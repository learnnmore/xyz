import { useState } from "react";
import Header from "./Header";
import Filters from "./Filters";
import ReplyModal from "./ReplyModal";
import AssignModal from "./AssignModal";
import { MdMessage } from "react-icons/md";
import { IoPersonAddSharp } from "react-icons/io5";
import { MdDone } from "react-icons/md";
import SidebarLayoutAdmin from "../../../layout/SidebarLayoutAdmin";
import axiosInstance from "../../../../components/ui/reusable/axiosInstance";
import { useEffect } from "react";
import { notifySuccess } from "../../../../components/ui/reusable/toast";

const MOCK_DATA = [
  {
    id: 1,
    name: "John Doe",
    email: "john@abc.com",
    company: "ABC Corp",
    message: "Need help logging in.",
    status: "open",
  },
  {
    id: 2,
    name: "Jane Smith",
    email: "jane@xyz.com",
    company: "XYZ Inc",
    message: "Payment not processing.",
    status: "closed",
  },
];

export default function SupportRequests() {
  const [requests, setRequests] = useState([]);
  const [filters, setFilters] = useState({ status: "", company: "" });
  const [isReplyOpen, setIsReplyOpen] = useState(false);
  const [isAssignOpen, setIsAssignOpen] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState("");
  const [selectedId, setSelectedId] = useState(null);

  useEffect(() => {
    const fetchSupportRequests = async () => {
      try {
        const res = await axiosInstance.get("/support/all-support", {
          withCredentials: true,
        });
        const transformed = res.data.supports.map((item) => ({
          id: item._id,
          name: item.raisedBy.name,
          email: item.raisedBy.email,
          company: item.companyName,
          message: item.message,
          status: item.status,
        }));
        setRequests(transformed);
      } catch (error) {
        console.error("Error fetching support requests:", error);
      }
    };

    fetchSupportRequests();
  }, []);

  const handleCloseRequest = async (id) => {
    try {
      const { data } = await axiosInstance.patch(
        `/support/${id}/close`,
        {},
        {
          withCredentials: true,
        }
      );

      if (data.success) {
        notifySuccess(data.message);
        setRequests((prev) =>
          prev.map((req) =>
            req.id === id ? { ...req, status: "closed" } : req
          )
        );
      }
    } catch (error) {
      if (error.response) {
        console.error(error.response.data.message);
      } else {
        console.error(error.message);
      }
    }
  };

  const openReply = (message, supportId) => {
    console.log(supportId);
    setSelectedMessage(message);
    setIsReplyOpen(true);
    setSelectedId(supportId);
  };

  const handleAssign = (agent) => {
    console.log("Assigned to:", agent.name);
  };

  const sendReply = (reply) => {
    console.log("Reply sent:", reply);
  };

  const filtered = requests.filter((req) => {
    const statusMatch = !filters.status || req.status === filters.status;
    const companyMatch = !filters.company || req.company === filters.company;
    return statusMatch && companyMatch;
  });

  return (
    <SidebarLayoutAdmin>
      <div className="h-screen bg-gradient-to-br from-[#0b0e14] via-[#11161c] to-[#12192a] text-white p-6">
        <div className="p-6 max-w-6xl mx-auto rounded shadow bg-gray-800">
          <Header />
          <Filters
            onFilterChange={setFilters}
            companies={requests.map((r) => r.company)}
          />
          <div className="overflow-x-auto">
            <table className="min-w-full table-auto border-gray-200 rounded shadow border p-4 bg-gradient-to-br from-[#0b0e14] via-[#11161c] to-[#12192a] text-white p-6">
              <thead className="text-gray-200">
                <tr>
                  <th className=" p-3 border">Name</th>
                  <th className="p-3 border">Email</th>
                  <th className="p-3 border">Company</th>
                  <th className="p-3 border">Message</th>
                  <th className="p-3 border">Status</th>
                  <th className="p-3 border">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((req) => (
                  <tr key={req.id} className="text-sm text-gray-200">
                    <td className="p-2 border">{req.name}</td>
                    <td className="p-2 border">{req.email}</td>
                    <td className="p-2 border">{req.company}</td>
                    <td className="p-2 border">{req.message}</td>
                    <td className="p-2 border">
                      <span
                        className={`px-2 py-1 rounded-full text-white text-xs font-medium ${
                          req.status === "open" ? "bg-red-500" : "bg-green-500"
                        }`}
                      >
                        {req.status.charAt(0).toUpperCase() +
                          req.status.slice(1)}
                      </span>
                    </td>
                    <td className="p-2 border space-x-2 flex justify-center">
                      <button
                        onClick={() => openReply(req.message, req.id)}
                        className="text-white hover:underline flex items-center px-2 py-1 bg-blue-500 rounded-md text-sm font-medium transition-all"
                      >
                        <MdMessage /> Reply
                      </button>

                      <button
                        onClick={() => setIsAssignOpen(true)}
                        className="text-white hover:underline flex items-center px-2 py-1 bg-yellow-500 rounded-md text-sm font-medium transition-all"
                      >
                        <IoPersonAddSharp /> Assign
                      </button>

                      <button
                        onClick={() => handleCloseRequest(req.id)}
                        className="text-white hover:underline flex items-center px-2 py-1 bg-red-500 rounded-md text-sm font-medium transition-all"
                      >
                        <MdDone />
                        Close
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filtered.length === 0 && (
              <div className="text-center text-gray-500 p-6">
                No support requests found.
              </div>
            )}
          </div>

          <ReplyModal
            isOpen={isReplyOpen}
            selectedId={selectedId}
            onClose={() => setIsReplyOpen(false)}
            onSend={sendReply}
            message={selectedMessage}
          />

          <AssignModal
            isOpen={isAssignOpen}
            onClose={() => setIsAssignOpen(false)}
            onAssign={handleAssign}
          />
        </div>
      </div>
    </SidebarLayoutAdmin>
  );
}
