import React, { useState } from "react";
import { Button } from "@ui/Button";
import { CheckCircle, XCircle } from "lucide-react";
import { useLocation } from "react-router-dom";
import SidebarLayout from "../../layout/SidebarLayout";
import { Input } from "../../../components/ui/Input";
import { useNavigate } from "react-router-dom";
import axiosInstanceManager from "../../../components/ui/reusable/axiosInstanceManager";
import { notifyError, notifySuccess } from "../../../components/ui/reusable/toast";


const patchUrlIfPdf = (url) => {
  if (!url) return '';
  return url.endsWith('.pdf') ? url.replace('/image/upload/', '/raw/upload/') : url;
};


export default function CompleteOnboarding() {
  // const [canSubmit2, setCanSubmit2] = useState(false);
  const [formData2, setFormData2] = useState({
    name: "",
    employeeId: "",
    designation: "",
    department: "",
    joiningDate: "",
    salaryInfo: 0,
    workLocation: "",
    email: "",
  });
  let navigate = useNavigate();

  const location = useLocation();
  const { employee } = location?.state;





  const handleChange2 = (e) => {
    setFormData2({ ...formData2, [e.target.name]: e.target.value });
  };

  const handleSendEmail = async () => {
    // Your email send logic goes here

    try {
      let response = axiosInstanceManager.post(
        "/manager/send-welcome-mail",
        employee,
        { withCredentials: true }
      );

      handleNext();
      notifySuccess("Welcome mail sent successfully");
    } catch (error) {
      console.log();
    }
  };

  const [formData3, setFormData3] = useState({
    salary: "",
    accountNumber: "",
    ifscCode: "",
    taxNumber: "",
    healthInsurancePlan: "",
    retirementPlan: "",
    otherBenefits: "",
  });

  const handleChange3 = (e) => {
    const { name, value, type } = e.target;
    setFormData3({
      ...formData3,
      [name]: value,
    });
  };

  const handleFinalize = async () => {
    try {
      let response = await axiosInstanceManager.post(
        "/manager/finalize-payroll",
        { payrollInfo: formData3, onboardingId: employee._id },
        { withCredentials: true }
      );
      console.log(response.data);
      if (response.status == 200) {
        alert("onboarding done");
        navigate("/manager-profile");
      }
    } catch (error) {
      console.log(error);
    }
    // alert("Onboarding Finalized!");
  };

  const handleNotifyHR = () => {
    notifySuccess("HR has been notified!");
  };

  const steps = [
    "Personal Info",
    "Job & Payroll Info",
    "Form Status",
    "Verify Details",
    "Send Verification Mail",
    "Finalize Payroll",
  ];

  const [currentStep, setCurrentStep] = useState(2); // starts at step 2
  const [employeeStatus, setEmployeeStatus] = useState("completed"); // "pending" or "completed"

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
      link: "http://localhost:8000/uploads/b.pdf",
    },
  ];

  const aproveDetails = async () => {
    try {
      let response = await axiosInstanceManager.get(
        `/manager/verify-onboarded-employee/${employee._id}`,
        { withCredentials: true }
      );
      

      console.log(response)
      if (response.status == 200)
        
        { 
          notifySuccess(response?.data?.message)
          handleNext();}
    } catch (error) {
    notifyError(error?.message);
    }
  };

  function DocumentChecklist() {
    return (
      <>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-gray-700 text-sm">
          {documents.map((doc, index) => (
            <div
              key={index}
              className={`flex items-center gap-3 p-4 rounded-lg border ${
                doc.status === "uploaded"
                  ? "bg-green-50 border-green-200"
                  : "bg-red-50 border-red-200"
              }`}
            >
              {doc.status === "uploaded" ? (
                <CheckCircle className="text-green-600" size={20} />
              ) : (
                <XCircle className="text-red-600" size={20} />
              )}
              <div className="flex flex-col">
                <span>{doc.name}</span>
                {doc.status === "uploaded" && (
                  <a
                    href={doc.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline text-xs mt-1"
                  >
                    View Document
                  </a>
                )}
                {doc.status === "missing" && (
                  <span className="text-xs text-gray-500 mt-1">
                    Document missing
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* <div className="flex justify-center gap-4 mt-10">
            <button className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-md">
              All Documents Verified
            </button>
            <button className="border border-red-600 text-red-600 hover:bg-red-50 px-6 py-2 rounded-md">
              Request Missing Docs
            </button>
          </div> */}
        {/* </div> */}
      </>
    );
  }

  const renderStepContent = () => {
    const cardClass =
      "max-w-5xl mx-auto bg-[#1f1f1f] text-white p-8 rounded-2xl shadow-lg mt-12 border border-gray-700";
    const sectionTitle = "text-2xl font-bold text-blue-300 mb-6";
    const labelClass = "text-sm text-gray-400";
    const valueClass = "text-base font-medium text-white";
    const gridColClass =
      "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-x-12 gap-y-6";

    switch (currentStep) {
      case 2:
        return (
          <div className={cardClass}>
            <h3 className={sectionTitle}>Form Status</h3>
            <p className="text-gray-400 mb-4">
              The onboarding form sent to the employee has been{" "}
              <span className="font-semibold text-blue-400">
                {employeeStatus === "completed"
                  ? "completed"
                  : "not completed yet"}
                .
              </span>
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

      case 3:
        return (
          <div className={cardClass}>
            <h3 className={sectionTitle}>Verify Employee Details</h3>
            <div className={gridColClass}>
              {[
                { label: "Full Name", value: employee?.jobInfo?.name },
                {
                  label: "Date of Birth",
                  value: employee?.personalInfo?.birthDate?.slice(0, 10),
                },
                { label: "Gender", value: employee?.personalInfo?.gender },
                { label: "Email", value: employee?.jobInfo?.email },
                // { label: "Phone", value: employee?.personalInfo?.phoneNumber },
                {
                  label: "Emergency Contact Name",
                  value: employee?.emergencyContact?.name,
                },
                {
                  label: "Emergency Phone",
                  value: employee?.emergencyContact?.phone,
                },
                { label: "Employee ID", value: employee?.jobInfo?.employeeId },
                {
                  label: "Date of Joining",
                  value: employee?.jobInfo?.joiningDate?.slice(0, 10),
                },
                { label: "Department", value: employee?.jobInfo?.department },
                { label: "Designation", value: employee?.jobInfo?.designation },
                {
                  label: "Address",
                  value: employee?.addressInfo?.streetAddress,
                },

                { label: "Pincode", value: employee?.addressInfo?.pincode },
                { label: "state", value: employee?.addressInfo?.state },
                { label: "city", value: employee?.addressInfo?.city },
              ].map(({ label, value }) => (
                <div key={label}>
                  <p className={labelClass}>{label}</p>
                  <p className={valueClass}>{value}</p>
                </div>
              ))}
            </div>

            <div className="mt-8 space-y-4">
              <h3 className="text-xl font-semibold">Uploaded Documents</h3>
              <div className="space-y-2">
                <p>
                  Govt ID:{" "}
                  <a
                    href={employee?.documents?.govtId}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-500 underline"
                  >
                    View
                  </a>
                </p>
                <p>
                  Resume:{" "}
                  <a
                 href={patchUrlIfPdf(employee?.documents?.resume)}

                    // href={employee?.documents?.resume}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-500 underline"
                  >
                    View
                  </a>
                </p>
                <p>
                  Offer Letter:{" "}
                  <a
                    href={employee?.documents?.offerLetter}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-500 underline"
                  >
                    View
                  </a>
                </p>
                <p className="mb-1">Certificates:</p>
                <ul className="list-disc list-inside">
                  {employee?.documents?.certificates?.map((url, index) => (
                    <li key={index}>
                      <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-500 underline"
                      >
                        Certificate {index + 1}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex justify-center gap-6 mt-10">
              <button
                onClick={aproveDetails}
                className="bg-green-700 text-white px-6 py-2 rounded-lg hover:bg-green-800 transition"
              >
                Approve Details
              </button>
              <button className="border border-red-500 text-red-400 px-6 py-2 rounded-lg hover:bg-red-900 hover:text-red-200 transition">
                Request Modification
              </button>
            </div>
          </div>
        );

      case 4:
        return (
          <div className={cardClass}>
            <h3 className={sectionTitle}>Send Welcome Email</h3>
            <div className={gridColClass}>
              {[
                { label: "Subject", value: "Welcome to onboarding process" },
                { label: "Employee Name", value: employee?.jobInfo?.name },
                { label: "Employee ID", value: employee?.jobInfo?.employeeId },
                { label: "Department", value: employee?.jobInfo?.department },
                { label: "Designation", value: employee?.jobInfo?.designation },
                {
                  label: "Work Location",
                  value: employee?.jobInfo?.workLocation,
                },
                {
                  label: "Manager Name",
                  value: employee?.adminPersonalInfo?.name,
                },
                {
                  label: "Manager Email",
                  value: employee?.adminPersonalInfo?.email,
                },
              ].map(({ label, value }) => (
                <div key={label}>
                  <p className={labelClass}>{label}</p>
                  <p className={valueClass}>{value}</p>
                </div>
              ))}
            </div>

            <div className="text-center mt-6">
              <button
                onClick={handleSendEmail}
                className="bg-green-700 text-white px-6 py-2 rounded-lg hover:bg-green-800 transition"
              >
                Send Welcome Email
              </button>
            </div>
          </div>
        );

      case 5:
        return (
          <div className={cardClass}>
            <h3 className={sectionTitle}>Finalize Payroll & Benefits Setup</h3>
            <div className={gridColClass}>
              <Input
                label="Salary Details"
                name="salary"
                value={formData3.salary}
                onChange={handleChange3}
                dark
              />
              <Input
                label=" Account Number"
                name="accountNumber"
                value={formData3.accountNumber}
                onChange={handleChange3}
                dark
              />
              <Input
                label=" IFSC code"
                name="ifscCode"
                value={formData3.ifscCode}
                onChange={handleChange3}
                dark
              />
              <Input
                label="Tax Info (PAN/UAN)"
                name="taxNumber"
                value={formData3.taxNumber}
                onChange={handleChange3}
                dark
              />
              <Input
                label="Health Insurance"
                name="healthInsurancePlan"
                value={formData3.healthInsurancePlan}
                onChange={handleChange3}
                dark
              />
              <Input
                label="Retirement Plan"
                name="retirementPlan"
                value={formData3.retirementPlan}
                onChange={handleChange3}
                dark
              />
              <Input
                label="Other Benefits"
                name="otherBenefits"
                value={formData3.otherBenefits}
                onChange={handleChange3}
                dark
              />
            </div>

            <div className="flex flex-col sm:flex-row justify-between mt-6 gap-4">
              <button
                onClick={handleFinalize}
                // disabled={!canSubmit2}
                className={`w-full sm:w-auto py-2 px-6 rounded-lg text-white font-semibold transition ${
                  true
                    ? "bg-green-700 hover:bg-green-800"
                    : "bg-gray-700 text-gray-400 cursor-not-allowed"
                }`}
              >
                Finalize Onboarding
              </button>
              <button
                onClick={handleNotifyHR}
                className="w-full sm:w-auto py-2 px-6 rounded-lg text-white bg-blue-600 hover:bg-blue-700 font-semibold"
              >
                Notify HR
              </button>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep((prev) => prev + 1);
    }
  };

  return (
    <SidebarLayout link="complete-employee">
      <div className="p-6 h-fit w-full max-w-4xl mx-auto bg-[#1f1f1f] text-white rounded-2xl shadow-lg border border-gray-700">
        {/* Stepper UI */}

        <div className="hidden md:block">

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
          {currentStep > 2 && (
            <button
              onClick={handlePrevious}
              className="px-4 py-2 bg-gray-700 text-gray-300 rounded hover:bg-gray-600 transition duration-300"
            >
              Previous
            </button>
          )}
          {currentStep < steps.length - 1 && currentStep !== -1 && (
            <button
              onClick={handleNext}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition duration-300"
            >
              Next
            </button>
          )}
        </div>
      </div>
    </SidebarLayout>
  );
}
