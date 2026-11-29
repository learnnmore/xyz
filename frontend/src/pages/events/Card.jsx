import { FaPlus } from "react-icons/fa";
import axiosInstanceEmployee from "../../components/ui/reusable/axiosInstanceEmployee";
import { notifySuccess } from "../../components/ui/reusable/toast";
import { useState } from "react";

const sendWishNotification = async (employeeId, name, customMessage) => {
  try {
    const response = await axiosInstanceEmployee.post(
      "/notifications/send",
      {
        receiverId: employeeId,
        message: customMessage,
      },
      { withCredentials: true }
    );

    if (response.status === 200) {
      notifySuccess("Notification sent:", response.data);
    }
  } catch (error) {
    console.error("Error sending notification:", error.response?.data || error.message);
  }
};

const Card = ({
  title,
  Icon,
  emptyText,
  showAdd,
  items = [],
  onAddClick,
  onEditClick,
  showCongratulate,
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [customMessage, setCustomMessage] = useState("");
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [loadingSend, setLoadingSend] = useState(false);

  const openModal = (employee) => {
    setSelectedEmployee(employee);
    setCustomMessage(`🎉 Congratulations ${employee.name} on your special day!`);
    setModalOpen(true);
  };

  const handleSend = async () => {
    setLoadingSend(true);
    await sendWishNotification(selectedEmployee.id, selectedEmployee.name, customMessage);
    setLoadingSend(false);
    setModalOpen(false);
    setCustomMessage("");
  };

  return (
    <>
      <div className="rounded-xl p-4 min-h-[180px] shadow-md hover:shadow-xl hover:scale-105 transition-all duration-300 w-full border-1 border-gray-600 max-w-full sm:max-w-sm bg-gradient-to-br  from-[#0b0e14] via-[#11161c] to-[#12192a] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="bg-blue-100 p-2 rounded-full text-blue-500 text-lg">
              <Icon />
            </div>
            <h2 className="text-lg text-gray-200 font-semibold">{title}</h2>
          </div>
          {showAdd && (
            <button
              onClick={onAddClick}
              className="text-green-500 text-xl hover:text-green-600"
            >
              <FaPlus />
            </button>
          )}
        </div>

        {items.length > 0 ? (
          <ul className="flex-grow overflow-auto space-y-3 text-gray-200 text-sm">
            {items.map((item, idx) => (
              <li
                key={idx}
                className="bg-gray-800/95 rounded-md p-3 flex items-start space-x-3"
              >
                {typeof item === "string" ? (
                  <p>{item}</p>
                ) : item.url ? (
                  <div className="flex justify-between items-start w-full">
                    <div>
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-blue-400 hover:underline"
                      >
                        {item.title || item.url}
                      </a>
                      {item.description && (
                        <p className="text-xs text-gray-300">{item.description}</p>
                      )}
                    </div>
                    {onEditClick && (
                      <button
                        onClick={() => onEditClick(item)}
                        className="text-yellow-400 text-xs ml-2 hover:underline"
                      >
                        Edit
                      </button>
                    )}
                  </div>
                ) : (
                  <>
                    {item.image && (
                      <img
                        src={
                          item.image ||
                          "https://th.bing.com/th/id/OIP.hGSCbXlcOjL_9mmzerqAbQHaHa?rs=1&pid=ImgDetMain"
                        }
                        alt={item.name}
                        className="w-12 h-12 border-1 rounded-full object-cover"
                      />
                    )}
                    <div>
                      <p className="font-medium text-white">{item.name}</p>

                      {item?.employeeId && (
                        <p className="text-xs text-gray-200">{item.employeeId}</p>
                      )}
                      {item?.yearsCompleted>0 && (
                        <p className="text-xs text-yellow-200">
                          🎉 {item.yearsCompleted} year
                          {item.yearsCompleted > 1 ? "s" : ""} completed
                        </p>
                      )}
                      {item?.date && (
                        <p className="text-xs text-green-300">📅 {item.date}</p>
                      )}
                      {item?.wish === "true" && (
                        <button
                          onClick={() => openModal(item)}
                          className="mt-2 bg-green-600 hover:bg-green-700 text-white text-xs px-3 py-1 rounded-md transition duration-200"
                        >
                          wish 🎉
                        </button>
                      )}
                    </div>
                  </>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="flex-grow flex items-center justify-center text-gray-400 text-sm text-center">
            {emptyText}
          </p>
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 bg-opacity-60 flex items-center justify-center">
          <div className="bg-white dark:bg-gray-900 rounded-lg p-6 w-[90%] max-w-md shadow-lg">
            <h2 className="text-lg font-bold mb-2 text-gray-800 dark:text-gray-100">
              Send Wish
            </h2>
            <textarea
              value={customMessage}
              onChange={(e) => setCustomMessage(e.target.value)}
              className="w-full p-2 border rounded-md text-black dark:text-white bg-white dark:bg-gray-800"
              rows={4}
            />
            <div className="mt-4 flex justify-end space-x-2">
              <button
                onClick={() => setModalOpen(false)}
                className="px-4 py-1 bg-gray-300 dark:bg-gray-700 text-gray-800 dark:text-white rounded-md"
                disabled={loadingSend}
              >
                Cancel
              </button>
              <button
                onClick={handleSend}
                disabled={loadingSend}
                className={`px-4 py-1 rounded-md text-white ${
                  loadingSend
                    ? "bg-green-400 cursor-not-allowed"
                    : "bg-green-600 hover:bg-green-700"
                }`}
              >
                {loadingSend ? (
                  <svg
                    className="animate-spin h-5 w-5 mx-auto text-white"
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
                      d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                    ></path>
                  </svg>
                ) : (
                  "Send"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Card;
