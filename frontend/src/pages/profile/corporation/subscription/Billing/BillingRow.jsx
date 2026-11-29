import { useState } from "react";
import { toast } from "react-toastify";
import axios from "axios";

const BillingRow = ({ payment }) => {
  const [isDownloading, setIsDownloading] = useState(false);

  const handleDownload = async () => {
    setIsDownloading(true);
    try {
      const response = await axios.get(`/api/invoices/${payment.id}`, {
        responseType: "blob",
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `Invoice-${payment.id}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      toast.error("Failed to download invoice.");
    } finally {
      setIsDownloading(false);
    }
  };

  const statusColor =
    payment.status.toLowerCase() === "success"
      ? "text-green-600 font-medium"
      : "text-red-600 font-medium";
  return (
    <tr className="border-b">
      <td className="p-4">{payment.date}</td>
      <td className="p-4">${payment.amount}</td>
      <td className="p-4">{payment.method}</td>
      <td className={`p-4 ${statusColor}`}>{payment.status}</td>
      <td className="p-4">
        <button
          onClick={handleDownload}
          className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700 disabled:opacity-50 flex items-center"
          disabled={isDownloading}
        >
          {isDownloading ? (
            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
              <circle
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
                className="opacity-25"
              />
              <path
                fill="currentColor"
                className="opacity-75"
                d="M4 12a8 8 0 018-8v4l3-3-3-3v4a8 8 0 000 16v-4l-3 3 3 3v-4a8 8 0 01-8-8z"
              />
            </svg>
          ) : (
            "Download"
          )}
        </button>
      </td>
    </tr>
  );
};

export default BillingRow;
