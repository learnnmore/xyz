import SidebarLayoutEmployee from "../../layout/SidebarLayoutEmployee";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/Button";
import { DownloadIcon } from "lucide-react";
import axiosInstanceEmployee from "@ui/reusable/axiosInstanceEmployee";
import {
  notifyError,
  notifySuccess,
} from "../../../components/ui/reusable/toast";

export default function MyPayroll() {
  const [searchName, setSearchName] = useState("");
  const [salaryData, setSalaryData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloadingId, setDownloadingId] = useState(null);

  useEffect(() => {
    const fetchPayrolls = async () => {
      setLoading(true);
      try {
        const res = await axiosInstanceEmployee.get(`/onboarding/payrolls`, {
          withCredentials: true,
        });
        setSalaryData(res.data.data);
      } catch (err) {
        // notifySuccess("No payrolls: " );
      } finally {
        setLoading(false);
      }
    };

    fetchPayrolls();
  }, []);

  const filteredData = salaryData.filter((item) =>
    item.employeeName?.toLowerCase().includes(searchName.toLowerCase())
  );

  const handleDownloadClick = async (slipId) => {
    try {
      setDownloadingId(slipId);
      const response = await axiosInstanceEmployee.get(
        `/onboarding/download-slip/${slipId}`,
        {
          responseType: "blob",
        }
      );

      if (response.status === 200) {
        const url = window.URL.createObjectURL(new Blob([response.data]));

        const link = document.createElement("a");
        link.href = url;

        const contentDisposition = response.headers["content-disposition"];
        const match = contentDisposition?.match(/filename="?(.+?)"?$/);
        const filename = match ? match[1] : "salary-slip.pdf";

        link.setAttribute("download", filename);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);

        notifySuccess("PDF downloaded successfully!");
      }
    } catch (error) {
      console.error("Error downloading salary slip:", error);
      notifyError("Download failed. Please try again.");
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <SidebarLayoutEmployee>
      <div className="flex flex-col mt-8 h-full sm:p-6 text-gray-200 my-4 rounded-lg shadow-md">
        <h2 className="text-2xl font-semibold mb-6 text-center">
          My Payroll / Salary Slips
        </h2>

        <div className="bg-gradient-to-br from-[#0b0e14] via-[#11161c] to-[#12192a] p-6 rounded-lg shadow-md max-w-5xl mx-auto w-full">
          <div className="mb-6">
            <label
              htmlFor="searchName"
              className="block text-sm font-medium mb-2 text-gray-300"
            >
              Filter by Employee Name
            </label>
            <input
              id="searchName"
              type="text"
              value={searchName}
              onChange={(e) => setSearchName(e.target.value)}
              placeholder="Enter employee name"
              disabled={loading}
              className="w-full sm:w-1/2 px-3 py-2 rounded-md bg-[#181f2c] text-white border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full bg-gradient-to-br from-[#0b0e14] via-[#11161c] to-[#12192a] border border-gray-700 rounded-lg text-sm">
              <thead>
                <tr className="bg-gradient-to-br from-[#273145] via-[#11161c] to-[#12192a] text-gray-300">
                  <th className="px-4 py-3 text-left">Manager Name</th>
                  <th className="px-4 py-3 text-left">EmployeeId</th>
                  <th className="px-4 py-3 text-left">EmployeeName</th>
                  <th className="px-4 py-3 text-left">Country</th>
                  <th className="px-4 py-3 text-left">Final Salary</th>
                  <th className="px-4 py-3 text-left">Action</th>
                </tr>
              </thead>
              <tbody>
                {loading && (
                  <tr>
                    <td colSpan="6" className="text-center py-6 text-gray-500">
                      Loading...
                    </td>
                  </tr>
                )}

                {!loading && filteredData.length === 0 && (
                  <tr>
                    <td colSpan="6" className="text-center py-6 text-gray-500">
                      No data found for entered employee name.
                    </td>
                  </tr>
                )}

                {!loading &&
                  filteredData.map((item) => (
                    <tr key={item.id}>
                      <td className="px-4 py-3">{item.managerName || "-"}</td>
                      <td className="px-4 py-3">{item.employeeId || "-"}</td>
                      <td className="px-4 py-3">{item.employeeName || "-"}</td>
                      <td className="px-4 py-3">{item.country || "-"}</td>
                      <td className="px-4 py-3">
                        ₹{item.finalSalary?.toLocaleString() || "0"}
                      </td>
                      <td className="px-4 py-3">
                        <Button
                          variant="outline"
                          size="sm"
                          className={`hover:bg-gray-800 text-gray-200 cursor-pointer flex items-center`}
                          onClick={() => handleDownloadClick(item.id)}
                          disabled={downloadingId === item.id}
                        >
                          {downloadingId === item.id ? (
                            <svg
                              className="animate-spin h-4 w-4 mr-2 text-white"
                              xmlns="http://www.w3.org/2000/svg"
                              fill="none"
                              viewBox="0 0 24 24"
                            >
                              <circle
                                className="opacity-25"
                                cx="12"
                                cy="12"
                                r="10"
                                stroke="currentColor"
                                strokeWidth="4"
                              ></circle>
                              <path
                                className="opacity-75"
                                fill="currentColor"
                                d="M4 12a8 8 0 018-8v4l4-4-4-4v4a8 8 0 000 16v-4l-4 4 4 4v-4a8 8 0 01-8-8z"
                              ></path>
                            </svg>
                          ) : (
                            <DownloadIcon className="w-4 h-4 mr-2 cursor-pointer" />
                          )}
                          <span>
                            {downloadingId === item.id
                              ? "Downloading..."
                              : "Download"}
                          </span>
                        </Button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* <div
          style={{
            position: "fixed",
            top: "-10000px",
            left: 0,
            width: "100%",
            height: "auto",
            overflow: "visible",
          }}
        >
          {selectedSlip && (
            <SalarySlip
              ref={componentRef}
              onReadyToPrint={onSalarySlipReady}
              companyLogo={
                selectedSlip.companyLogo ||
                "https://codexuslabs.com/img/logonew.png"
              }
              companyName={selectedSlip.companyName || "CodexusLabs"}
              payMonth={selectedSlip.payMonth || "N/A"}
              employeeDetails={selectedSlip.employeeDetails || {}}
              earnings={selectedSlip.earnings || []}
              deductions={selectedSlip.deductions || []}
              netSalary={selectedSlip.netSalary || 0}
            />
          )}
        </div> */}
      </div>
    </SidebarLayoutEmployee>
  );
}
