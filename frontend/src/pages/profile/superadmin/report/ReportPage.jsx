import { useState } from "react";
import SidebarLayoutAdmin from "../../../layout/SidebarLayoutAdmin";
import {
  HiOutlineBriefcase,
  HiOutlineUserGroup,
  HiOutlineClipboardCheck,
  HiOutlineChartBar,
  HiOutlineArrowSmUp,
  HiOutlineArrowSmDown,
  HiOutlineDocumentDownload,
} from "react-icons/hi";

const mockReportData = {
  companyStats: {
    total: 5,
    active: 4,
    inactive: 1,
    growthRate: 12.5,
  },
  employeeStats: {
    total: 546,
    managers: 45,
    regularEmployees: 501,
    newHires: 23,
    terminated: 5,
    growthRate: 3.4,
  },
  departmentDistribution: [
    { name: "IT", count: 124 },
    { name: "HR", count: 45 },
    { name: "Finance", count: 67 },
    { name: "Marketing", count: 78 },
    { name: "Operations", count: 151 },
    { name: "R&D", count: 81 },
  ],
  recentReports: [
    {
      id: 1,
      title: "Monthly Employee Summary",
      date: "2023-05-15T10:30:00",
      type: "HR Analytics",
      size: "2.4 MB",
    },
    {
      id: 2,
      title: "Company Performance Q2",
      date: "2023-04-30T14:45:00",
      type: "Financial",
      size: "3.7 MB",
    },
    {
      id: 3,
      title: "Department Productivity",
      date: "2023-05-10T09:15:00",
      type: "Operations",
      size: "1.8 MB",
    },
    {
      id: 4,
      title: "Annual Leave Summary",
      date: "2023-05-05T16:20:00",
      type: "HR Analytics",
      size: "1.2 MB",
    },
  ],
};

const StatCard = ({ title, value, icon, change, changeType }) => {
  return (
    <div className="card fluffy-border">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-gray-400 font-medium">{title}</h3>
        <div className="w-10 h-10 rounded-full bg-primary-light flex items-center justify-center">
          {icon}
        </div>
      </div>
      <div className="flex items-end justify-between">
        <div>
          <p className="text-2xl font-bold mb-1">{value}</p>
          {change && (
            <div
              className={`flex items-center text-sm ${
                changeType === "increase" ? "text-green-400" : "text-red-400"
              }`}
            >
              {changeType === "increase" ? (
                <HiOutlineArrowSmUp />
              ) : (
                <HiOutlineArrowSmDown />
              )}
              <span>{change}%</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const ReportPage = () => {
  const [timeRange, setTimeRange] = useState("month");
  const [reportType, setReportType] = useState("all");

  return (
    <SidebarLayoutAdmin>
      <div>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <h1 className="text-2xl md:text-3xl font-bold">
            Reports & Analytics
          </h1>

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex rounded-lg overflow-hidden">
              <button
                onClick={() => setTimeRange("week")}
                className={`px-4 py-2 ${
                  timeRange === "week"
                    ? "bg-secondary text-white"
                    : "bg-primary-light text-gray-300"
                }`}
              >
                Week
              </button>
              <button
                onClick={() => setTimeRange("month")}
                className={`px-4 py-2 ${
                  timeRange === "month"
                    ? "bg-secondary text-white"
                    : "bg-primary-light text-gray-300"
                }`}
              >
                Month
              </button>
              <button
                onClick={() => setTimeRange("year")}
                className={`px-4 py-2 ${
                  timeRange === "year"
                    ? "bg-secondary text-white"
                    : "bg-primary-light text-gray-300"
                }`}
              >
                Year
              </button>
            </div>

            <button className="btn btn-primary">Generate Report</button>
          </div>
        </div>
        {/* Statistics Summary */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <StatCard
            title="Total Companies"
            value={mockReportData.companyStats.total}
            icon={<HiOutlineBriefcase className="text-secondary" size={24} />}
            change={mockReportData.companyStats.growthRate}
            changeType="increase"
          />
          <StatCard
            title="Total Employees"
            value={mockReportData.employeeStats.total}
            icon={<HiOutlineUserGroup className="text-secondary" size={24} />}
            change={mockReportData.employeeStats.growthRate}
            changeType="increase"
          />
          <StatCard
            title="New Hires"
            value={mockReportData.employeeStats.newHires}
            icon={
              <HiOutlineClipboardCheck className="text-secondary" size={24} />
            }
            change="8.2"
            changeType="increase"
          />
          <StatCard
            title="Turnover Rate"
            value="0.91%"
            icon={<HiOutlineChartBar className="text-secondary" size={24} />}
            change="0.4"
            changeType="decrease"
          />
        </div>
        {/* Department Distribution */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {" "}
          <div className="card lg:col-span-2 fluffy-border">
            <h3 className="text-xl font-bold mb-4 pb-2 border-b border-gray-700">
              Employee Distribution
            </h3>

            {/* Chart would go here - using a placeholder */}
            <div className="h-64 bg-primary-light rounded-lg flex items-center justify-center">
              <div className="text-center">
                <HiOutlineChartBar
                  size={40}
                  className="mx-auto text-secondary mb-2"
                />
                <p className="text-gray-400">
                  Chart visualization would be here
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  (Would typically use Chart.js or similar library)
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-4">
              {mockReportData.departmentDistribution.map((dept, index) => (
                <div key={index} className="bg-primary-light rounded-lg p-3">
                  <p className="text-secondary font-medium">{dept.name}</p>
                  <div className="flex justify-between items-center">
                    <p className="text-xl font-bold">{dept.count}</p>
                    <p className="text-gray-400 text-sm">employees</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="card fluffy-border">
            <h3 className="text-xl font-bold mb-4 pb-2 border-b border-gray-700">
              Employee Types
            </h3>

            <div className="h-64 bg-primary-light rounded-lg flex items-center justify-center mb-4">
              <div className="text-center">
                <HiOutlineChartBar
                  size={40}
                  className="mx-auto text-secondary mb-2"
                />
                <p className="text-gray-400">Pie chart would be here</p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-secondary"></div>
                  <span>Regular Employees</span>
                </div>
                <span className="font-bold">
                  {mockReportData.employeeStats.regularEmployees}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-accent"></div>
                  <span>Managers</span>
                </div>
                <span className="font-bold">
                  {mockReportData.employeeStats.managers}
                </span>
              </div>
            </div>
          </div>
        </div>
        {/* Recent Reports */}{" "}
        <div className="card fluffy-border">
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-gray-700">
            <h3 className="text-xl font-bold">Recent Reports</h3>

            <div>
              <select
                className="bg-primary-light text-gray-300 rounded-lg px-3 py-1 border border-gray-700 focus:outline-none focus:ring-2 focus:ring-secondary text-sm"
                value={reportType}
                onChange={(e) => setReportType(e.target.value)}
              >
                <option value="all">All Types</option>
                <option value="hr">HR Analytics</option>
                <option value="financial">Financial</option>
                <option value="operations">Operations</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left text-gray-400">
                  <th className="pb-3">Report Name</th>
                  <th className="pb-3">Type</th>
                  <th className="pb-3">Date</th>
                  <th className="pb-3">Size</th>
                  <th className="pb-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                {mockReportData.recentReports.map((report) => (
                  <tr key={report.id} className="hover:bg-primary-light">
                    <td className="py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded bg-primary flex items-center justify-center">
                          <HiOutlineDocumentDownload className="text-secondary" />
                        </div>
                        <span>{report.title}</span>
                      </div>
                    </td>
                    <td className="py-3">{report.type}</td>
                    <td className="py-3">
                      {new Date(report.date).toLocaleDateString()}
                    </td>
                    <td className="py-3">{report.size}</td>
                    <td className="py-3 text-right">
                      <button className="btn bg-primary-light hover:bg-primary text-gray-300 hover:text-white text-sm px-3 py-1">
                        Download
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </SidebarLayoutAdmin>
  );
};

export default ReportPage;
