import React, { useState } from "react";

import SuspendModal from "./Modal/SuspendModal";
import ResetPasswordModal from "./Modal/ResetPasswordModal";
import ViewLoginsDrawer from "./Modal/ViewLoginDrawer";
import { MdNavigateNext } from "react-icons/md";
import { GrFormPrevious } from "react-icons/gr";
import { useEffect } from "react";
import axiosInstance from "../../../../components/ui/reusable/axiosInstance";

const DataTable = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [sortKey, setSortKey] = useState("");
  const [sortOrder, setSortOrder] = useState("asc");
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 5;

  const [actionType, setActionType] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedUserName, setSelectedUserName] = useState("");

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await axiosInstance.get("/company/all-users");
        const fetchedUsers = response.data.data.map((user, idx) => ({
          ...user,
          id: idx + 1,
          lastLogin: new Date().toISOString(),
          company: user.companyName || "N/A",
          status: user.status
            ? user.status.charAt(0).toUpperCase() + user.status.slice(1)
            : "N/A",
        }));
        setUsers(fetchedUsers);
      } catch (error) {
        console.error("Failed to fetch users:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  const closeModal = () => {
    setActionType("");
    setSelectedUser(null);
  };

  const handleAction = (action, userId,userName) => {
    setSelectedUser(userId);
    setSelectedUserName(userName)
    setActionType(action.toLowerCase().replace(" ", "-"));
  };

  const toggleSort = (key) => {
    if (sortKey === key) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortKey(key);
      setSortOrder("asc");
    }
  };

  const sortedUsers = [...users].sort((a, b) => {
    if (!sortKey) return 0;
    const valA = a[sortKey]?.toLowerCase?.() || a[sortKey];
    const valB = b[sortKey]?.toLowerCase?.() || b[sortKey];
    if (valA < valB) return sortOrder === "asc" ? -1 : 1;
    if (valA > valB) return sortOrder === "asc" ? 1 : -1;
    return 0;
  });

  const paginatedUsers = sortedUsers.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  return (
    <div className="w-10/12 mx-auto overflow-x-auto bg-white border rounded-md shadow-sm bg-box-dark">
      <table className="min-w-full text-sm text-left">
        <thead className="bg-gray-200">
          <tr className="bg-box-dark">
            <th
              className="p-3 cursor-pointer "
              onClick={() => toggleSort("name")}
            >
              Name {sortKey === "name" && (sortOrder === "asc" ? "▲" : "▼")}
            </th>
            <th className="p-3">Email</th>
            <th className="p-3">Role</th>
            <th className="p-3">Company</th>
            <th className="p-3">Status</th>
            {/* <th
              className="p-3 cursor-pointer"
              onClick={() => toggleSort("lastLogin")}
            >
              Last Login{" "}
              {sortKey === "lastLogin" && (sortOrder === "asc" ? "▲" : "▼")}
            </th> */}
            <th className="p-3">Actions</th>
          </tr>
        </thead>
        <tbody>
          {paginatedUsers.map((user) => (
            <tr key={user.id} className="border-t">
              <td className="p-3">{user.name}</td>
              <td className="p-3">{user.email}</td>
              <td className="p-3">{user.role}</td>
              <td className="p-3">{user.company}</td>
              <td className="p-3">
                <span
                  className={`px-2 py-1 rounded-full text-xs font-semibold ${
                    user.status === "Active"
                      ? "bg-green-100 text-green-800"
                      : "bg-red-100 text-red-800"
                  }`}
                >
                  {user.status}
                </span>
              </td>
              <td className="p-3 space-x-2">
                <button
                  onClick={() => handleAction("Suspend", user)}
                  className="text-red-600 hover:underline"
                >
                  Suspend
                </button>
                <button
                  onClick={() => handleAction("Reset Password", user)}
                  className="text-blue-600 hover:underline"
                >
                  Reset Password
                </button>
                <button
                  onClick={() => handleAction("View Logins", user._id,user.name)}
                  className="text-gray-700 hover:underline"
                >
                  View Logins
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {/* Pagination */}
      <div className="flex justify-between items-center p-4">
        <span className="text-sm">
          Page {currentPage} of {Math.ceil(users.length / rowsPerPage)}
        </span>
        <div className="space-x-2">
          <button
            onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
            className="px-3 py-1 border rounded disabled:opacity-50"
          >
            <GrFormPrevious />
          </button>
          <button
            onClick={() =>
              setCurrentPage((prev) =>
                prev < Math.ceil(users.length / rowsPerPage) ? prev + 1 : prev
              )
            }
            disabled={currentPage >= Math.ceil(users.length / rowsPerPage)}
            className="px-3 py-1 border rounded disabled:opacity-50"
          >
            <MdNavigateNext />
          </button>
        </div>
      </div>
      {/* Modals / Drawer  */}
      {actionType === "suspend" && selectedUser && (
        <SuspendModal user={selectedUser} onClose={closeModal} />
      )}
      {actionType === "reset-password" && selectedUser && (
        <ResetPasswordModal user={selectedUser} onClose={closeModal} />
      )}
      {actionType === "view-logins" && selectedUser && (
        <ViewLoginsDrawer username={selectedUserName} user={selectedUser} onClose={closeModal} />
      )}
    </div>
  );
};

export default DataTable