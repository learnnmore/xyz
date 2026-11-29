import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import axiosInstance from "../../../../../components/ui/reusable/axiosInstance";

export default function PaymentSuccess() {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get("session_id");

  const [paymentInfo, setPaymentInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchPaymentInfo() {
      try {
        const { data } = await axiosInstance.get(
          `/payment/payment-info?session_id=${sessionId}`
        );
        setPaymentInfo(data.paymentInfo);
      } catch (err) {
        setError(err?.response?.data?.message || "Something went wrong");
      } finally {
        setLoading(false);
      }
    }

    if (sessionId) fetchPaymentInfo();
    else {
      setError("Invalid session ID");
      setLoading(false);
    }
  }, [sessionId]);

  if (loading)
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-50">
        <div className="text-xl font-medium animate-pulse text-gray-600">
          Fetching payment details...
        </div>
      </div>
    );

  if (error)
    return (
      <div className="flex justify-center items-center min-h-screen bg-red-50">
        <div className="text-lg font-semibold text-red-600">{error}</div>
      </div>
    );

  const {
    planId,
    billingCycle,
    amount,
    status,
    invoiceNumber,
    transactionId,
    paymentDate,
    subscriptionEndDate,
  } = paymentInfo;

  const renderItem = (label, value) => (
    <div className="flex flex-col">
      <span className="font-medium text-gray-500">{label}</span>
      <span className="text-gray-800 truncate font-semibold">{value}</span>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto bg-white shadow-2xl rounded-2xl p-8">
        <div className="flex flex-col items-center">
          <CheckCircle2 className="text-green-600 w-20 h-20 mb-4" />
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            Payment Successful!
          </h1>
          <p className="text-gray-600 mb-6 text-center max-w-xl">
            Thank you for subscribing. Below are your payment details.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm text-gray-700">
          {renderItem("Plan Name", planId.planName)}
          {renderItem("Billing Cycle", billingCycle)}
          {renderItem("Amount Paid", `$${amount}`)}
          {renderItem("Status", status)}
          {renderItem("Invoice Number", invoiceNumber)}
          {renderItem("Transaction ID", transactionId)}
          {renderItem("Payment Date", new Date(paymentDate).toLocaleString())}
          {renderItem(
            "Valid Till",
            new Date(subscriptionEndDate).toLocaleDateString()
          )}
        </div>

        <div className="mt-8 text-center">
          <Link
            to="/company-dashboard"
            className="bg-blue-600 text-white px-6 py-2 rounded-lg shadow hover:bg-blue-700 transition"
          >
            Go to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
