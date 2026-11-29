import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import StatBadge from "../companyPage/StatBadge";
import CompanyDetailsSection from "./CompanyDetailsSection";
import {
  HiArrowLeft,
  HiMail,
  HiPhone,
  HiLocationMarker,
  HiCalendar,
  HiUserGroup,
  HiOfficeBuilding,
} from "react-icons/hi";
import axiosInstance from "../../../../components/ui/reusable/axiosInstance";
import SidebarLayoutAdmin from "../../../layout/SidebarLayoutAdmin";

const AdminCompanyProfile = () => {
  const { id } = useParams();
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchCompanyDetails = async () => {
    try {
      const { data } = await axiosInstance.get(`/company/company-detail/${id}`);
      setCompany(data.data);
    } catch (err) {
      console.error("Error fetching company details", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanyDetails();
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-secondary"></div>
      </div>
    );
  }

  if (!company) {
    return (
      <div className="flex flex-col items-center justify-center h-full">
        <h2 className="text-2xl font-bold mb-4">Company Not Found</h2>
        <p className="text-gray-400 mb-6">
          The company you're looking for doesn't exist or has been removed.
        </p>
        <Link to="/" className="btn btn-primary">
          Return to Companies List
        </Link>
      </div>
    );
  }
  return (
    <>
      <SidebarLayoutAdmin>
        <div className="mb-6">
          <Link
            to="/"
            className="text-secondary flex items-center gap-1 hover:underline mb-4"
          >
            <HiArrowLeft />
            <span>Back to Companies</span>
          </Link>

          <div className="flex flex-col md:flex-row md:items-center gap-6">
            <div className="w-24 h-24 md:w-32 md:h-32 rounded-lg overflow-hidden bg-primary flex items-center justify-center">
              {company.logo ? (
                <img
                  src={company.logo}
                  alt={`${company.name} logo`}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-4xl font-bold text-gray-400">
                  {company.name.charAt(0)}
                </span>
              )}
            </div>

            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-3 mb-2">
                <h1 className="text-3xl font-bold">{company.name}</h1>
                <span
                  className={`badge ${
                    company.status === "active"
                      ? "badge-active"
                      : "badge-inactive"
                  }`}
                >
                  {company.status}
                </span>
              </div>
              <p className="text-gray-400 mb-4">{company.industry || "N/A"}</p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="flex items-center gap-2 text-gray-300">
                  <HiMail className="text-secondary" />
                  <span>{company.email || "N/A"}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-300">
                  <HiPhone className="text-secondary" />
                  <span>{company.phone || "N/A"}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-300">
                  <HiCalendar className="text-secondary" />
                  <span>
                    Joined {new Date(company.createdDate).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <StatBadge label="Total Employees" count={company.totalEmployees} />
          <StatBadge label="Total Managers" count={company.totalManagers} />
          <StatBadge label="Departments" count={company.departmentCount} />
        </div>

        <CompanyDetailsSection title="Company Information">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h4 className="text-gray-400 mb-1">Description</h4>
              <p>{company.description || "No description available."}</p>
            </div>
            <div>
              <div className="mb-3">
                <h4 className="text-gray-400 mb-1">Website</h4>
                <p className="text-secondary hover:underline">
                  <a
                    href={company.website}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {company.website || "N/A"}
                  </a>
                </p>
              </div>
              <div>
                <h4 className="text-gray-400 mb-1">Address</h4>
                <div className="flex items-start gap-2">
                  <HiLocationMarker className="text-secondary mt-1 flex-shrink-0" />
                  <span>{company.address || "N/A"}</span>
                </div>
              </div>
            </div>
          </div>
        </CompanyDetailsSection>

        <CompanyDetailsSection title="Department Overview">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            {company.departments.map((dept, index) => (
              <div
                key={index}
                className="flex items-center p-3 bg-primary-light rounded-lg"
              >
                <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center mr-3">
                  <HiOfficeBuilding className="text-secondary" size={20} />
                </div>
                <div>
                  <h4 className="font-medium">{dept.department}</h4>
                  <p className="text-sm text-gray-400">
                    {dept.managers} Managers • {dept.employees} Employees
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CompanyDetailsSection>
      </SidebarLayoutAdmin>
    </>
  );
};

export default AdminCompanyProfile;
