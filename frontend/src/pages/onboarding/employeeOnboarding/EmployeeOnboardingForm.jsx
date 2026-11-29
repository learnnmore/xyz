import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { CheckCircle, Circle } from "lucide-react";
import SidebarForOnboarding from "@layout/SidebarForOnboarding";
import axiosInstanceEmployee from "@ui/reusable/axiosInstanceEmployee";
import { useNavigate } from "react-router-dom";
import {
  notifyError,
  notifySuccess,
} from "../../../components/ui/reusable/toast";
const steps = [
  "Personal Info",
  "Address",
  "Emergency",
  "security",
  "Work Info",
  "Documents",
];

const EmployeeOnboardingForm = () => {
  const token = useParams();
  const id = useParams();
  const [isLoading, setIsLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState({
    birthDate: "",
    gender: "",
    phoneNumber: "",
  });
  let navigate = useNavigate();
  const [employeeData, setEmployeeData] = useState({
    id: "",
    department: "",
    role: "",

    workLocation: "",
  });

  let [formData2, setFormData2] = useState({
    streetAddress: "",
    city: "",
    state: "",
    pincode: null,
  });

  let [formData3, setFormData3] = useState({
    name: "",
    phone: "",
  });

  let [formData4, setFormData4] = useState({
    password: "",
    confirmPassword: "",
    securityQuestion: "",
    securityAnswer: "",
  });

  const [files, setFiles] = useState({
    govtId: null,
    resume: null,
    offerLetter: null,
    certificates: [],
  });

  const handleFileChange = (e) => {
    const { name, files: selectedFiles } = e.target;
    if (name === "certificates") {
      setFiles((prev) => ({ ...prev, [name]: [...selectedFiles] }));
    } else {
      setFiles((prev) => ({ ...prev, [name]: selectedFiles[0] }));
    }
  };

  const goNext = () => {
    if (currentStep < steps.length - 1) setCurrentStep(currentStep + 1);
  };

  const goBack = () => {
    if (currentStep > 0) setCurrentStep(currentStep - 1);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleInputChange2 = (e) => {
    const { name, value } = e.target;
    setFormData2({
      ...formData2,
      [name]: value,
    });
  };

  const handleInputChange3 = (e) => {
    const { name, value } = e.target;
    setFormData3({
      ...formData3,
      [name]: value,
    });
  };

  const handleInputChange4 = (e) => {
    const { name, value } = e.target;
    setFormData4({
      ...formData4,
      [name]: value,
    });
  };

  const [isValid, setIsValid] = useState(false);

  // Validation logic
  useEffect(() => {
    const phoneRegex = /^[0-9]{10}$/;

    const isFormValid =
      formData.birthDate.trim() !== "" &&
      formData.gender.trim() !== "" &&
      phoneRegex.test(formData.phoneNumber.trim());

    setIsValid(isFormValid);
  }, [formData]);

  const handleFirst = async () => {
    if (!isValid) {
      notifyError("Please fill all fields correctly");
      return;
    }

    try {
      setIsLoading(true);
      const response = await axiosInstanceEmployee.post(
        `/onboarding/employee/${token.id}/step1`,
        formData
      );

      if (response.status == 200) {
        notifySuccess(response?.data?.message);
        goNext();
      }
    } catch (error) {
      notifyError(error?.message);
    }
    setIsLoading(false);
  };

  const [isValidAddress, setIsValidAddress] = useState(false);

  useEffect(() => {
    const pincodeRegex = /^[0-9]{6}$/;

    const isValid =
      formData2.streetAddress.trim() !== "" &&
      formData2.city.trim() !== "" &&
      formData2.state.trim() !== "" &&
      pincodeRegex.test(formData2.pincode);

    setIsValidAddress(isValid);
  }, [formData2]);

  const handleSecond = async () => {
    if (!isValidAddress) {
      notifyError("Please fill all address fields correctly");
      return;
    }
    try {
      setIsLoading(true);
      const response = await axiosInstanceEmployee.post(
        `/onboarding/employee/${token.id}/step2`,
        formData2
      );

      if (response.status == 200) {
        notifySuccess(response?.data?.message);
        goNext();
      }
    } catch (error) {
      notifyError(error?.message);
    }
    setIsLoading(false);
  };


  const [isValidEmergency, setIsValidEmergency] = useState(false);

useEffect(() => {
  const phoneRegex = /^[0-9]{10}$/;

  const isValid =
    formData3.name.trim() !== "" &&
    phoneRegex.test(formData3.phone.trim());

  setIsValidEmergency(isValid);
}, [formData3]);


  const handleThird = async () => {
    if (!isValidEmergency) {
      notifyError("Please enter valid emergency contact details.");
      return;
    }
    setIsLoading(true);
    try {
      const response = await axiosInstanceEmployee.post(
        `/onboarding/employee/${token.id}/step3`,
        formData3
      );

      if (response.status == 200) {
        notifySuccess(response?.data?.message);
        goNext();
      }
    } catch (error) {
      notifyError(error?.message);
    }
    setIsLoading(false);
  };


  const [isValidSecurity, setIsValidSecurity] = useState(false);
  const [passwordStrengthMsg, setPasswordStrengthMsg] = useState("");
const [passwordMatchMsg, setPasswordMatchMsg] = useState("");


useEffect(() => {
  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;


  if (formData4.password === "") {
    setPasswordStrengthMsg("");
  } else if (passwordRegex.test(formData4.password)) {
    setPasswordStrengthMsg("✅ Strong password");
  } else {
    setPasswordStrengthMsg("⚠️ Weak password (Min 8 chars, uppercase, lowercase & number)");
  }

  // Password match message
  if (formData4.confirmPassword === "") {
    setPasswordMatchMsg("");
  } else if (formData4.password === formData4.confirmPassword) {
    setPasswordMatchMsg("✅ Passwords match");
  } else {
    setPasswordMatchMsg("❌ Passwords do not match");
  }

  const isValid =
    passwordRegex.test(formData4.password) &&
    formData4.password === formData4.confirmPassword &&
    formData4.securityQuestion.trim() !== "" &&
    formData4.securityAnswer.trim() !== "";

  setIsValidSecurity(isValid);
}, [formData4]);




  const handleFourth = async () => {
    if (!isValidSecurity) {
      notifyError("Please fill all fields correctly");
      return;
    }
    try {
      setIsLoading(true);
      const response = await axiosInstanceEmployee.post(
        `/onboarding/employee/${token.id}/step4`,
        formData4
      );

      if (response.status == 200) {
        notifySuccess(response?.data?.message);
        goNext();
      }
    } catch (error) {
      notifyError(error?.message);
    }
    setIsLoading(false);  
  };

  const handleFifth = async () => {
    try {
      const response = await axiosInstanceEmployee.get(
        `/onboarding/employee/${token.id}/info`
      );

      let { jobInfo, adminPersonalInfo } = response.data;

      setEmployeeData({
        id: jobInfo.employeeId,
        department: jobInfo.department,
        role: jobInfo.designation,
        workLocation: jobInfo.workLocation,
      });
      if (response.status == 200) {
        notifySuccess(response?.data?.message);
      }
    } catch (error) {
      console.log(error?.message);
    }
  };

  const [isValidDocs, setIsValidDocs] = useState(false);

useEffect(() => {
  const valid =
    files.govtId !== null &&
    files.resume !== null &&
    files.offerLetter !== null;

  setIsValidDocs(valid);
}, [files]);


  const handleSubmit = async () => {


    if (!isValidDocs) {
      notifyError("Please upload all required documents");
      return;
    }

    setIsLoading(true); 
    const formData = new FormData();
    if (files.govtId) formData.append("govtId", files.govtId);
    if (files.resume) formData.append("resume", files.resume);
    if (files.offerLetter) formData.append("offerLetter", files.offerLetter);
    if (files.certificates.length > 0) {
      files.certificates.forEach((file) =>
        formData.append("certificates", file)
      );
    }

    try {
      const res = await axiosInstanceEmployee.post(
        `/onboarding/employee/${token.id}/step5`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );
      if (res.status == 200) {
        navigate("/employee-onboarding-success", {
          state: {
            id: employeeData.id,
            manager: employeeData.manager,
            email: employeeData.managerEmail,
          },
        });
      }

      notifySuccess("Documents submitted ");
    } catch (error) {
      notifyError(error?.message);
    }
    setIsLoading(false);  
  };
  useEffect(() => {
    handleFifth();
  }, []);

  useEffect(() => {
    console.log("employeedata updated");
  }, [employeeData]);

  const renderStepIndicator = () => (
    <div className="flex justify-between items-center mb-8 px-2 sm:px-6 lg:px-12">
      {steps.map((label, index) => (
        <div
          key={index}
          className="flex flex-col items-center text-xs sm:text-sm w-full relative"
        >
          {index < currentStep ? (
            <CheckCircle className="text-blue-600 w-6 h-6 mb-1" />
          ) : index === currentStep ? (
            <div className="relative">
              <Circle className="text-blue-600 animate-pulse w-6 h-6 mb-1" />
              <span className="absolute top-0 left-0 right-0 text-center text-blue-600 font-bold text-xs">
                {index + 1}
              </span>
            </div>
          ) : (
            <Circle className="text-gray-400 w-6 h-6 mb-1" />
          )}

          <span
            className={`font-medium ${
              index === currentStep ? "text-blue-600" : "text-gray-400"
            }`}
          >
            {label}
          </span>

          {/* Conditionally render dashed line from step 1 to 4 */}
          {index >= 0 && index < steps.length - 1 && (
            <div className="absolute top-3 left-22  h-1 w-full border-b border-dashed border-gray-300 z-0"></div>
          )}
        </div>
      ))}
    </div>
  );

  const renderFormFields = () => {
    switch (currentStep) {
      case 0:
        return (
          <>
            <div className="mb-3">
              <label className="block text-sm font-medium text-white mb-1">
                Date of Birth
              </label>
              <input
                type="date"
                name="birthDate" 
                value={formData.birthDate}
                onChange={handleInputChange}
                className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>
            <div className="mb-3">
              <label className="block text-sm font-medium text-white mb-1">
                Gender
              </label>
              <select
                name="gender"
                value={formData.gender}
                onChange={handleInputChange}
                className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400"
              >
                  <option className="bg-gray-600" value="Select">
                  Select
                </option>
                <option className="bg-gray-600" value="Male">
                  Male
                </option>
                <option className="bg-gray-600" value="Female">
                  Female
                </option>
                <option className="bg-gray-600" value="Other">
                  Other
                </option>
              </select>
            </div>
            <div className="mb-3">
              <label className="block text-sm font-medium text-white mb-1">
                Phone Number
              </label>
              <input
                type="tel"
                name="phoneNumber"
                value={formData.phoneNumber}
                onChange={handleInputChange}
                className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>

            <button
              onClick={handleFirst}
              className={`mx-auto mt-4 p-2 rounded-md transition-all ${
                isValid && !isLoading
                  ? "bg-green-600 text-white hover:bg-green-700"
                  : "bg-gray-600 text-white cursor-not-allowed"
              }`}
            >
              {isLoading ? "submitting..." : "submit"}
            </button>
          </>
        );

      case 1:
        return (
          <>
            <div className="mb-3">
              <label className="block text-sm font-medium text-white mb-1">
                Street Address
              </label>
              <input
                type="text"
                name="streetAddress"
                value={formData2.streetAddress}
                onChange={handleInputChange2}
                className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>
            <div className="mb-3">
              <label className="block text-sm font-medium text-white mb-1">
                City
              </label>
              <input
                type="text"
                name="city"
                value={formData2.city}
                onChange={handleInputChange2}
                className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>

            <div className="mb-3">
              <label className="block text-sm font-medium text-white mb-1">
                state
              </label>
              <input
                type="text"
                name="state"
                value={formData2.state}
                onChange={handleInputChange2}
                className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>

            <div className="mb-3">
              <label className="block text-sm font-medium text-white mb-1">
                pincode
              </label>
              <input
                type="number"
                name="pincode"
                value={formData2.pincode}
                onChange={handleInputChange2}
                className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>

            <button
              onClick={handleSecond}
              className={`mx-auto mt-4 p-2 rounded-md transition-all ${
                isValidAddress && !isLoading
                  ? "bg-green-600 text-white hover:bg-green-700"
                  : "bg-gray-600 text-white cursor-not-allowed"
              }`}
            >
              {!isLoading ? "submit" : "submitting.."}
            </button>
          </>
        );

      case 2:
        return (
          <>
            <div className="mb-3">
              <label className="block text-sm font-medium text-white mb-1">
                Emergency Contact Name
              </label>
              <input
                type="text"
                name="name"
                value={formData3.name}
                onChange={handleInputChange3}
                className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>
            <div className="mb-3">
              <label className="block text-sm font-medium text-white mb-1">
                Emergency Contact Phone
              </label>
              <input
                type="tel"
                name="phone"
                value={formData3.phone}
                onChange={handleInputChange3}
                className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>

            <button
              onClick={handleThird}
              disabled={!isValidEmergency || isLoading}
              className={`
    mx-auto mt-4 p-2 rounded-md transition-all
    ${
      isLoading
        ? "bg-gray-600 text-white cursor-wait"
        : isValidEmergency
        ? "bg-green-600 text-white hover:bg-green-700"
        : "bg-gray-600 text-white cursor-not-allowed"
    }
  `}
            >
              {isLoading ? "Submitting..." : "Submit"}
            </button>
          </>
        );

      case 3:
        return (
          <>
            <div className="mb-3">
              <label className="block text-sm font-medium text-white mb-1">
                New Password
              </label>
              <input
                type="password"
                name="password"
                value={formData4.password}
                onChange={handleInputChange4}
                className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>

            {/* Password Strength Message */}
{passwordStrengthMsg && (
  <p className="text-sm mt-1" style={{ color: passwordStrengthMsg.includes("✅") ? "green" : "orange" }}>
    {passwordStrengthMsg}
  </p>
)}
            <div className="mb-3">
              <label className="block text-sm font-medium text-white mb-1">
                Confirm Password
              </label>
              <input
                type="password"
                name="confirmPassword"
                value={formData4.confirmPassword}
                onChange={handleInputChange4}
                className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>


            {/* Password Match Message */}
{passwordMatchMsg && (
  <p className="text-sm mt-1" style={{ color: passwordMatchMsg.includes("✅") ? "green" : "red" }}>
    {passwordMatchMsg}
  </p>
)}



            <div className="mb-3">
              <label className="block text-sm font-medium text-white mb-1">
                Security Question
              </label>
              <input
                type="text"
                name="securityQuestion"
                value={formData4.securityQuestion}
                onChange={handleInputChange4}
                placeholder="What was the name of your first pet?"
                className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>

            <div className="mb-3">
              <label className="block text-sm font-medium text-white mb-1">
                Security Answer
              </label>
              <input
                type="text"
                name="securityAnswer"
                value={formData4.securityAnswer}
                onChange={handleInputChange4}
                placeholder="charlie"
                className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>

            <button
  onClick={handleFourth}
  disabled={!isValidSecurity || isLoading}
  className={`
    mx-auto mt-4 p-2 rounded-md transition-all
    ${
      isLoading
        ? "bg-gray-600 text-white cursor-wait"
        : isValidSecurity
        ? "bg-green-600 text-white hover:bg-green-700"
        : "bg-gray-600 text-white cursor-not-allowed"
    }
  `}
>
  {isLoading ? "Submitting..." : "Submit"}
</button>

          </>
        );

      case 4:
        return (
          <>
            <div className="mb-3">
              <label className="block text-sm font-medium text-white mb-1">
                Employee ID
              </label>
              <input
                type="text"
                name="employeeId"
                value={employeeData.id}
                disabled
                className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>
            <div className="mb-3">
              <label className="block text-sm font-medium text-white mb-1">
                Department
              </label>
              <input
                type="text"
                name="department"
                value={employeeData.department}
                disabled
                className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>
            <div className="mb-3">
              <label className="block text-sm font-medium text-white mb-1">
                Role
              </label>
              <input
                type="text"
                name="role"
                value={employeeData.role}
                disabled
                className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>

            <div className="mb-3">
              <label className="block text-sm font-medium text-white mb-1">
                Work Location
              </label>
              <input
                name="workLocation"
                type="text"
                value={employeeData.workLocation}
                disabled
                className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400"
              ></input>
            </div>
          </>
        );

      case 5:
        return (
          <>
            <div className="mb-3">
              <label className="block text-sm font-medium text-white mb-1">
                Government ID
              </label>
              <input
                type="file"
                name="govtId"
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                onChange={handleFileChange}
                className="w-full p-2 border border-gray-300 rounded-md"
              />
            </div>

            <div className="mb-3">
              <label className="block text-sm font-medium text-white mb-1">
                Resume
              </label>
              <input
                type="file"
                name="resume"
                accept=".pdf,.doc,.docx"
                onChange={handleFileChange}
                className="w-full p-2 border border-gray-300 rounded-md"
              />
            </div>

            <div className="mb-3">
              <label className="block text-sm font-medium text-white mb-1">
                Offer Letter
              </label>
              <input
                type="file"
                name="offerLetter"
                accept=".pdf,.doc,.docx"
                onChange={handleFileChange}
                className="w-full p-2 border border-gray-300 rounded-md"
              />
            </div>

            <div className="mb-3">
              <label className="block text-sm font-medium text-white mb-1">
                Certificates
              </label>
              <input
                type="file"
                name="certificates"
                accept=".pdf,.jpg,.jpeg,.png"
                multiple
                onChange={handleFileChange}
                className="w-full p-2 border border-gray-300 rounded-md"
              />
            </div>
          </>
        );

      default:
        return null;
    }
  };

  return (
    <SidebarForOnboarding step={currentStep}>
      <div className="max-w-5xl mx-auto px-4 py-10  bg-[#1d1d1d] shadow-2xl rounded-xl border border-gray-100 mt-12">
        <h1 className="text-4xl font-bold text-center text-white mb-8">
          Employee Onboarding{" "}
        </h1>

        <div className="hidden md:block">{renderStepIndicator()}</div>

        <div className="p-6 rounded-lg bg-gradient-to-br bg-[#383939] border-blue-200 shadow-inner">
          <h2 className="text-xl font-semibold text-white mb-4">
            Step {currentStep + 1}: {steps[currentStep]}
          </h2>
          {renderFormFields()}
        </div>

        <div className="mt-8 flex justify-between">
          <button
            onClick={goBack}
            disabled={currentStep === 0}
            className={`px-6 py-2 rounded-md text-white transition duration-300 ${
              currentStep === 0
                ? "bg-gray-300 cursor-not-allowed"
                : "bg-blue-500 hover:bg-blue-600"
            }`}
          >
            Previous
          </button>

          {currentStep < steps.length - 1 ? (
            <button
              onClick={goNext}
              className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition duration-300"
            >
              Next
            </button>
          ) : (
            <button
  onClick={handleSubmit}
  disabled={!isValidDocs}
  className={`  p-2 rounded-md transition-all 
    ${isValidDocs && !isLoading
      ? "bg-green-600 text-white hover:bg-green-700" 
      : "bg-gray-600 text-white cursor-not-allowed"}`}
>
{isLoading?"submiting":"Submit Documents"}  
</button>

          )}
        </div>
      </div>
    </SidebarForOnboarding>
  );
};

export default EmployeeOnboardingForm;
