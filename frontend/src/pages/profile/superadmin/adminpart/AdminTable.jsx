const AdminTable = ({ data, onSuspendClick, onResetClick }) => {
  return (
    <div className="overflow-x-auto">
      <table className=" w-10/12 mx-auto table-auto border-gray-100 rounded shadow border mb-4 bg-box-dark text-white p-6">
        <thead className="">
          <tr>
            <th className="p-3 border">Name</th>
            <th className="p-3 border">Email</th>
            <th className="p-3 border">Role</th>
            <th className="p-3 border">Status</th>
            <th className="p-3 border">Actions</th>
          </tr>
        </thead>
        <tbody>
          {data.map((admin, index) => (
            <tr key={index} className="text-sm text-gray-200">
              <td className="p-3 border">{admin.name}</td>
              <td className="p-3 border">{admin.email}</td>
              <td className="p-3 border">{admin.role}</td>
              <td className="p-3 border">
                <span
                  className={`px-2 py-1 rounded-full text-white text-xs font-medium ${
                    admin.status === "Active" ? "bg-green-500" : "bg-red-500"
                  }`}
                >
                  {admin.status}
                </span>
              </td>
              <td className="p-3 border space-x-2 flex justify-center">
                <button
                  onClick={() => onSuspendClick(admin)}
                  className="px-3 py-1 bg-yellow-500 text-white rounded hover:bg-yellow-600 text-sm"
                >
                  Suspend
                </button>
                <button
                  onClick={() => onResetClick(admin)}
                  className="px-3 py-1 bg-gray-500 text-white rounded hover:bg-gray-600 text-sm"
                >
                  Reset Password
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {data.length === 0 && (
        <div className="text-center text-gray-500 p-6">No admins found.</div>
      )}
    </div>
  );
};
export default AdminTable;
