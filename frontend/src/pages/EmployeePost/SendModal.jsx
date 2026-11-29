import axios from "axios";
import { useEffect, useState } from "react";
import { FaCheckCircle } from "react-icons/fa";
import { MdOutlineClose } from "react-icons/md";

const SendModal = ({ onClose }) => {
  const [employees, setEmployees] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selectedEmployees, setSelectedEmployees] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

  const toggleSelectEmployee = (employeeId) => {
    setSelectedEmployees((prev) =>
      prev.includes(employeeId)
        ? prev.filter((id) => id !== employeeId)
        : [...prev, employeeId]
    );
  };

  useEffect(() => {
    const fetchEmployee = async () => {
      setLoading(true);
      try {
        const response = await axios.get(
          "http://localhost:9000/api/v1/onBoarding/allEmployees",
          { withCredentials: true }
        );

        setEmployees(response.data.employees);
      } catch (error) {
        setError(error.response?.data || error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchEmployee();
  }, []);

  const filteredEmployee = employees.filter((emp) =>
    emp.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSendToSelected = () => {
    console.log("Send to selected employees:", selectedEmployees);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-gray-800 rounded-lg shadow-xl px-4 pt-4 pb-6 w-[600px] max-h-[80vh]]">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold mb-4 text-gray-200">
            Send Post
          </h2>
          <button
            className="text-gray-500 hover:text-red-500 p-2 rounded-full hover:bg-gray-100 transition-colors duration-200"
            aria-label="Close"
            onClick={onClose}
          >
            <MdOutlineClose size={24} />
          </button>
        </div>

        <input
          type="text"
          placeholder="Search"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full text-gray-200 mb-4 px-4 py-2 rounded-full border border-gray-300 focus:outline-none focus:ring focus:border-blue-400"
        />

        {loading && <p className="text-gray-400">Loading employees...</p>}
        {error && <p className="text-red-500">Error: {error}</p>}

        <div className="grid grid-cols-4 gap-4 max-h-[50vh] overflow-y-auto">
          {!loading && filteredEmployee.length === 0 ? (
            <p className="col-span-4 text-center text-gray-200">
              No employee found
            </p>
          ) : (
            filteredEmployee.map((emp) => {
              const isSelected = selectedEmployees.includes(emp.employeeId);
              return (
                <div
                  key={emp.employeeId}
                  className="flex flex-col items-center text-center"
                >
                  <div
                    className="relative w-20 h-20 cursor-pointer"
                    onClick={() => toggleSelectEmployee(emp.employeeId)}
                  >
                    <img
                      src={
                        emp.image?.trim() ||
                        "https://th.bing.com/th/id/OIP.hGSCbXlcOjL_9mmzerqAbQHaHa?rs=1&pid=ImgDetMain"
                      }
                      alt={emp.name}
                      className={`w-20 h-20 rounded-full object-cover border-2 ${
                        isSelected ? "border-blue-500" : "border-gray-300"
                      }`}
                    />

                    {isSelected && (
                      <FaCheckCircle className="absolute bottom-0 right-0 text-blue-600 bg-white rounded-full text-xl" />
                    )}
                  </div>
                  <p className="mt-2 text-sm font-medium text-gray-200 truncate w-full">
                    {emp.name}
                  </p>
                  <p className="text-xs font-thin">{emp.employeeId}</p>
                </div>
              );
            })
          )}
        </div>

        {selectedEmployees.length > 0 && (
          <div className=" mt-6 flex justify-end">
            <button
              onClick={handleSendToSelected}
              className="bg-blue-600 text-white px-6 py-2 my-2 sm:w-auto  w-full rounded-lg hover:bg-blue-700"
            >
              Send
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default SendModal;
