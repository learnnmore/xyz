import { Link } from "react-router-dom";
import StatBadge from "./StatBadge";
import {
  HiOutlineEye,
  HiOutlinePencil,
  HiOutlineTrash,
  HiOutlineUser,
  HiOutlineOfficeBuilding,
} from "react-icons/hi";

const CompanyCard = ({ company }) => {
  return (
    <div className="card hover:shadow-xl transition-shadow duration-300 fluffy-border">
      <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">
        {/* Company Logo */}
        <div className="w-20 h-20 rounded-lg bg-primary-light flex items-center justify-center overflow-hidden">
          {company.image ? (
            <img
              src={company.image}
              alt={`${company.companyName} logo`}
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="text-2xl font-bold text-gray-400">
              {company.companyName?.charAt(0)}
            </span>
          )}
        </div>

        {/* Company Info */}
        <div className="flex-1 text-center sm:text-left">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
            <h3 className="text-xl font-bold">{company.companyName}</h3>
            <span
              className={`badge ${
                company.status === "active" ? "badge-active" : "badge-inactive"
              }`}
            >
              {company.status === "active" ? "Active" : "Inactive"}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
            <p className="text-gray-400 text-sm">
              Registered on{" "}
              {new Date(company.createdAt).toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })}
            </p>
            <div className="flex items-center gap-2 text-xs text-gray-400">
              <span className="flex items-center gap-1">
                <HiOutlineUser className="text-secondary" />
                {company.managerCount ?? 0} Managers
              </span>
              <span className="flex items-center gap-1">
                <HiOutlineOfficeBuilding className="text-secondary" />
                {company.departmentCount ?? 0} Departments
              </span>
            </div>
          </div>

          {/* Company Members Total Count */}
          <div className="mb-4">
            <h4 className="text-sm text-gray-400 font-semibold uppercase tracking-wider">
              Company Members
            </h4>
            <p className="text-white text-lg font-bold">
              {company.totalCount ?? 0}
            </p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-4">
            <StatBadge label="Managers" count={company.managerCount ?? 0} />
            <StatBadge label="Employees" count={company.employeeCount ?? 0} />
            <StatBadge
              label="Departments"
              count={company.departmentCount ?? 0}
            />
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-center sm:justify-between border-t border-gray-700 pt-4 mt-2">
            <p className="text-sm text-gray-400 mb-3 sm:mb-0">
              {company.status === "active" ? (
                <span className="text-green-400">● Online</span>
              ) : (
                <span className="text-red-400">● Offline</span>
              )}
            </p>
            <div className="flex gap-2">
              <Link
                to={`/company/${company._id}`}
                className="btn bg-primary-light hover:bg-secondary text-white flex items-center gap-1 py-1.5"
                title="View company details"
              >
                <HiOutlineEye size={18} /> View
              </Link>
              <button
                className="btn bg-primary-light hover:bg-blue-600 text-white flex items-center gap-1 py-1.5"
                title="Edit company"
                onClick={() => console.log("Edit company:", company._id)}
              >
                <HiOutlinePencil size={18} /> Edit
              </button>
              <button
                className="btn bg-primary-light hover:bg-red-600 text-white flex items-center gap-1 py-1.5"
                title="Delete company"
                onClick={() => console.log("Delete company:", company._id)}
              >
                <HiOutlineTrash size={18} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CompanyCard;
