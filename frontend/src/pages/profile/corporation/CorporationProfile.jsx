import { useEffect, useState } from "react";
import { motion } from "framer-motion";

import {
  FaUserCheck,
  FaArrowLeft,
  FaArrowRight,
  FaBuilding,
} from "react-icons/fa";
import SidbarForCompany from "../../layout/SidbarForCompany";
import { useDispatch } from "react-redux";
import { setCompanyProfile } from "../../../redux/companySlice";

import axiosInstance from "../../../components/ui/reusable/axiosInstance";
import PaginationControls from "../../../components/ui/PaginationControls";

const CorporationProfile = () => {
  const [adminProfile, setAdminProfile] = useState(null);
  const [employeesData, setEmployeesData] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const dispatch = useDispatch();

  const fetchEmployees = async (page = 1) => {
    try {
      const { data } = await axiosInstance.get(
        `/company/employee-details-manager?page=${page}`,
        { withCredentials: true }
      );
      setEmployeesData(data.data || []);
      setCurrentPage(data.pagination.currentPage);
      setTotalPages(data.pagination.totalPages);
    } catch (error) {
      const message = error?.response?.data?.message;
      console.log(message);
    }
  };

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { data } = await axiosInstance.get("/company/get-profile", {
          withCredentials: true,
        });
        dispatch(setCompanyProfile(data?.admin));
        setAdminProfile(data.admin);
      } catch (error) {
        const message = error?.response?.data?.message;
        console.log(message);
      }
    };

    fetchProfile();
    fetchEmployees();
  }, [dispatch]);

  const nextPage = () => {
    if (currentPage < totalPages) {
      fetchEmployees(currentPage + 1);
    }
  };

  const prevPage = () => {
    if (currentPage > 1) {
      fetchEmployees(currentPage - 1);
    }
  };

  return (
    <SidbarForCompany>
      <div className="h-fit bg-gradient-to-br from-black via-[#111827] to-black text-white py-6 px-4 font-sans">
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: -60 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
        >
          <h1 className="text-4xl font-extrabold text-white flex items-center justify-center gap-3">
            <FaBuilding className="text-3xl" /> Company Profile
          </h1>
          <p className="text-gray-400 mt-2">
            Overview and onboarded employees,Managers
          </p>
        </motion.div>

        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Company Details */}
          <motion.div
            className="md:col-span-2 bg-sidebar-dark p-6 rounded-2xl shadow-lg border border-gray-700"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1 }}
          >
            <h2 className="text-2xl font-bold mb-6 text-blue-100 flex items-center gap-2">
              <FaBuilding /> Company Information
            </h2>
            <div className="grid sm:grid-cols-2 gap-6 text-sm">
              <div>
                <p className="text-gray-400">Company Name</p>
                <p className="text-white font-semibold">
                  {adminProfile?.companyName}
                </p>
              </div>
              <div>
                <p className="text-gray-400">Role</p>
                <p className="text-white font-semibold">{adminProfile?.role}</p>
              </div>
              <div>
                <p className="text-gray-400">Company Website</p>
                <p className="text-white font-semibold">
                  {adminProfile?.website}
                </p>
              </div>
              <div>
                <p className="text-gray-400">Email</p>
                <p className="text-white font-semibold">
                  {adminProfile?.email}
                </p>
              </div>
              <div>
                <p className="text-gray-400">Contact</p>
                <p className="text-white font-semibold">
                  {adminProfile?.contact == ""
                    ? "Not updated"
                    : adminProfile?.contact}
                </p>
              </div>
              <div>
                <p className="text-gray-400">Industry</p>
                <p className="text-white font-semibold">
                  {adminProfile?.industry == ""
                    ? "Not updated"
                    : adminProfile?.industry}
                </p>
              </div>
              <div>
                <p className="text-gray-400">Created at</p>
                <p className="text-white font-semibold">
                  {adminProfile?.createdAt?.slice(0, 10)}
                </p>
              </div>
              <div>
                <p className="text-gray-400">Address</p>
                <p className="text-white font-semibold">
                  {adminProfile?.address == ""
                    ? "Not updated"
                    : adminProfile?.address}
                </p>
              </div>
              <div>
                <p className="text-gray-400">city</p>
                <p className="text-white font-semibold">{adminProfile?.city}</p>
              </div>
              <div>
                <p className="text-gray-400">state</p>
                <p className="text-white font-semibold">
                  {adminProfile?.state}
                </p>
              </div>
              <div>
                <p className="text-gray-400">pin</p>
                <p className="text-white font-semibold">{adminProfile?.pin}</p>
              </div>
            </div>
          </motion.div>

          {/* Employees Section */}
          <motion.div
            className="bg-sidebar-dark p-6 rounded-2xl shadow-lg border border-gray-700"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1 }}
          >
            <h2 className="text-xl font-semibold text-blue-100 mb-4 flex items-center gap-2">
              <FaUserCheck /> Onboarded Employees
            </h2>
            <div className="space-y-4">
              {employeesData.map((emp, index) => (
                <div
                  key={index}
                  className="p-4 bg-box rounded-xl border border-gray-600"
                >
                  <h3 className="text-white font-semibold">
                    {emp.employeeName}
                  </h3>
                  <p className="text-gray-400">{emp.employeeDepartment}</p>
                  <p className="text-gray-500 text-xs">
                    Email: {emp.employeeEmail}
                  </p>
                  <p className="text-gray-500 text-xs">
                    Onboarded By: {emp.onboardedByManager}
                  </p>
                </div>
              ))}
            </div>

            <PaginationControls
              currentPage={currentPage}
              totalPages={totalPages}
              nextPage={nextPage}
              prevPage={prevPage}
              goToPage={(page) => fetchEmployees(page)}
            />
          </motion.div>
        </div>
      </div>
    </SidbarForCompany>
  );
};

export default CorporationProfile;
