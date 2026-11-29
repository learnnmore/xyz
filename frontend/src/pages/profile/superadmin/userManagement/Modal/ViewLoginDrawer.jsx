import { useEffect, useState } from "react";
import axiosInstance from "../../../../../components/ui/reusable/axiosInstance";

const ViewLoginsDrawer = ({ username, user, onClose }) => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    if (user) {
      fetchLoginLogs(user, currentPage);
    }
  }, [user, currentPage]);

  const fetchLoginLogs = async (userId, page = 1) => {
    try {
      setLoading(true);
      const res = await axiosInstance.get(
        `/company/login-log/${userId}?page=${page}&limit=5`
      );
      setLogs(res.data.data || []);
      setTotalPages(res.data.totalPages);
    } catch (error) {
      console.error("Login logs fetch error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="w-full max-w-3xl h-full bg-white shadow-lg p-6 overflow-y-auto border-l bg-box-dark">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">
            Login History for {username}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-red-600"
          >
            ✕
          </button>
        </div>

        {loading ? (
          <p>Loading logs...</p>
        ) : logs.length === 0 ? (
          <p>No login history found.</p>
        ) : (
          <>
            <table className="w-full text-sm border">
              <thead className="bg-gray-100 bg-box-dark">
                <tr>
                  <th className="p-2 border">Date</th>
                  <th className="p-2 border">IP Address</th>
                  <th className="p-2 border">Location</th>
                  <th className="p-2 border">Device Info</th>
                  <th className="p-2 border">Status</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log, i) => (
                  <tr key={i} className="border-t">
                    <td className="p-2 border">
                      {new Date(log?.createdAt).toLocaleString()}
                    </td>
                    <td className="p-2 border">{log?.ipAddress}</td>
                    <td className="p-2 border">
                      {log?.location?.city || "Unknown"},{" "}
                      {log?.location?.country || "Unknown"}
                    </td>
                    <td className="p-2 border">
                      {log?.deviceInfo?.device || "Unknown"}
                      <br />
                      {log?.deviceInfo?.browser || "Unknown"}
                      <br />
                      {log?.deviceInfo?.os || "Unknown"}
                    </td>
                    <td
                      className={`p-2 border font-medium ${
                        log.status === "Success"
                          ? "text-green-600"
                          : "text-red-600"
                      }`}
                    >
                      {log.status}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Pagination */}
            <div className="flex justify-center mt-6 space-x-2">
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="px-3 py-1 bg-gray-200 rounded disabled:opacity-50"
              >
                Prev
              </button>

              {Array.from({ length: totalPages }, (_, i) => (
                <button
                  key={i}
                  onClick={() => handlePageChange(i + 1)}
                  className={`px-3 py-1 rounded ${
                    currentPage === i + 1
                      ? "bg-blue-600 text-white"
                      : "bg-gray-200"
                  }`}
                >
                  {i + 1}
                </button>
              ))}

              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="px-3 py-1 bg-gray-200 rounded disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default ViewLoginsDrawer;
