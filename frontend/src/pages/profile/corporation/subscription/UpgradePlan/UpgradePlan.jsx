import { useEffect, useState } from "react";
import axiosInstance from "../../../../../components/ui/reusable/axiosInstance";
import { loadStripe } from "@stripe/stripe-js";
import { notifyError, notifySuccess } from "../../../../../components/ui/reusable/toast";

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);

const UpgradePlan = () => {
  const [plans, setPlans] = useState([]);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [billingType, setBillingType] = useState("");
  const [discountCode, setDiscountCode] = useState(0);
  const [discountApplied, setDiscountApplied] = useState(false);
  const [companyPayments, setCompanyPayments] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedPaymentId, setSelectedPaymentId] = useState(null);
  const [refundReason, setRefundReason] = useState("");


  useEffect(() => {
    const fetchPlans = async () => {
      try {
        const { data } = await axiosInstance.get("/company/all-plan");
        setPlans(data.data);
      } catch (err) {
        console.error("Failed to fetch plans", err);
      }
    };

    fetchPlans();
  }, []);

  const handleSelect = (planId) => {
    const selected = plans.find((p) => p._id === planId);
    setSelectedPlan(selected);
    setBillingType("");
    setDiscountApplied(false);
    setDiscountCode(0);
  };

  const handleBillingToggle = (type) => {
    setBillingType(type);
    if (type === "yearly") {
      const discount = selectedPlan.yearlyPrice * 0.1;
      setDiscountApplied(true);
      setDiscountCode(discount);
    } else {
      setDiscountApplied(false);
      setDiscountCode(0);
    }
  };

  const selectedPrice =
    billingType === "monthly"
      ? selectedPlan?.monthlyPrice || 0
      : selectedPlan?.yearlyPrice || 0;

  const finalPrice = selectedPrice - discountCode;

  const handlePayment = async () => {
    if (!selectedPlan || !billingType) {
      notifyError("Please select a plan and billing type before proceeding.");
      return;
    }

    try {
      const { data } = await axiosInstance.post(
        "/payment/create-checkout-session",
        {
          planId: selectedPlan._id,
          billingCycle: billingType,
          isTrial: selectedPlan.trialAvailable,
        }
      );

      const { url } = data;

      if (!url) {
        notifyError("Payment URL not found");
        return;
      }

      window.location.href = url;
    } catch (error) {
      console.error("Error during payment process:", error);
    }
  };

  const openModal = (paymentId) => {
    setSelectedPaymentId(paymentId);
    setRefundReason("");
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedPaymentId(null);
    setRefundReason("");
  };

  useEffect(() => {
    const fetchPayments = async () => {
      try {
        const { data } = await axiosInstance.get(
          "/payment/company-payment-info",
          { withCredentials: true }
        );
        setCompanyPayments(data.payments);
      } catch (err) {
        console.error("Failed to fetch company payments", err);
      }
    };

    fetchPayments();
  }, []);

  const handleRefundSubmit = async (e) => {
  e.preventDefault();

  if (!refundReason.trim()) {
    notifyError("Please enter a reason for refund");
    return;
  }

  try {
    const {data} = await axiosInstance.post('/payment/refund', {
      paymentId: selectedPaymentId,
      refundReason: refundReason,
    });

    if (data.status === 200) {
      notifySuccess("Refund processed successfully");
      setShowModal(false);
      setRefundReason('');
      setSelectedPaymentId(null);
    }
  } catch (error) {
    console.error("Refund error:", error);
    alert(error.response?.data?.message || "Something went wrong. Try again.");
  }
};

  return (
    <div className="bg-gradient-to-br from-black via-gray-900 to-black text-white p-6">
      <div className="max-w-6xl mx-auto px-4 py-8 ">
        <h1 className="text-3xl font-bold mb-6">Upgrade Your Plan</h1>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8 mb-10">
          {plans.map((plan) => (
            <div
              key={plan._id}
              className={`flex flex-col justify-between h-full border rounded-lg p-8 shadow-lg hover:shadow-xl transition-shadow duration-300 ease-in-out ${
                selectedPlan === plan._id
                  ? "border-indigo-600"
                  : "border-gray-300"
              } bg-white w-full mx-auto`}
            >
              <div>
                <h2 className="text-2xl font-extrabold mb-3 text-gray-900 tracking-tight">
                  {plan.planName.charAt(0).toUpperCase() +
                    plan.planName.slice(1)}
                </h2>
                <p className="text-gray-600 text-base mb-6 leading-relaxed font-medium">
                  {plan.planDescription}
                </p>

                <div className="flex items-center gap-6 mb-4">
                  <div className="bg-indigo-50 text-indigo-700 px-6 py-3 rounded-lg font-semibold text-xl flex items-baseline gap-1 shadow-sm">
                    ${plan.monthlyPrice.toFixed(2)}
                    <span className="text-sm font-normal text-indigo-600">
                      / mo
                    </span>
                  </div>
                  <div className="bg-indigo-100 text-indigo-900 px-6 py-3 rounded-lg font-semibold text-xl flex items-baseline gap-1 shadow-md">
                    ${plan.yearlyPrice.toFixed(2)}
                    <span className="text-sm font-normal text-indigo-700">
                      / yr
                    </span>
                  </div>
                </div>

                {/* Trial info just below the price buttons */}
                <div className="mb-6">
                  {plan.trialAvailable ? (
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-start gap-3">
                      <span className="text-green-600 text-xl mt-1">✅</span>
                      <div>
                        <p className="text-green-800 font-semibold text-sm mb-1">
                          Free Trial Available
                        </p>
                        <p className="text-green-700 text-sm">
                          Enjoy{" "}
                          <span className="font-bold">
                            {plan.trialDays} days
                          </span>{" "}
                          of full access before committing!
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
                      <span className="text-red-500 text-xl mt-1">❌</span>
                      <p className="text-red-700 font-medium text-sm">
                        No trial is available for this plan.
                      </p>
                    </div>
                  )}
                </div>

                <ul className="mb-8 text-gray-700 space-y-3 min-h-[140px]">
                  {plan.modulesIncluded.map((feature, i) => (
                    <li
                      key={i}
                      className="flex items-center text-base font-medium"
                    >
                      <span className="mr-3 text-indigo-600 font-extrabold text-xl leading-none">
                        ✓
                      </span>
                      {feature.moduleName.charAt(0).toUpperCase() +
                        feature.moduleName.slice(1)}
                    </li>
                  ))}
                </ul>
              </div>

              <button
                onClick={() => handleSelect(plan._id)}
                className={`w-full py-3 rounded-lg text-white font-semibold tracking-wide shadow-md transition-colors duration-300 ${
                  selectedPlan === plan._id
                    ? "bg-indigo-700 cursor-default"
                    : "bg-indigo-600 hover:bg-indigo-700"
                }`}
                disabled={selectedPlan === plan._id}
              >
                {selectedPlan === plan._id ? "Selected" : "Select Plan"}
              </button>
            </div>
          ))}
        </div>

        {selectedPlan && (
          <div className="flex justify-center mb-6">
            <div className="bg-white p-1 rounded-full shadow-lg border flex items-center gap-1 transition">
              <button
                className={`px-5 py-2 rounded-full font-semibold text-sm transition-all duration-300 ${
                  billingType === "monthly"
                    ? "bg-indigo-600 text-white shadow"
                    : "bg-gray-100 text-gray-700"
                }`}
                onClick={() => handleBillingToggle("monthly")}
              >
                Monthly Billing
              </button>
              <button
                className={`px-5 py-2 rounded-full font-semibold text-sm transition-all duration-300 ${
                  billingType === "yearly"
                    ? "bg-indigo-600 text-white shadow"
                    : "bg-gray-100 text-gray-700"
                }`}
                onClick={() => handleBillingToggle("yearly")}
              >
                Yearly Billing
              </button>
              {/* <button
                className={`px-5 py-2 rounded-full font-semibold text-sm transition-all duration-300 ${
                  billingType === "trial"
                    ? "bg-indigo-600 text-white shadow"
                    : "bg-gray-100 text-gray-700"
                }`}
                onClick={() => handleBillingToggle("trial")}
              >
                Free Trial
              </button> */}
            </div>
          </div>
        )}

        {selectedPlan && billingType && (
          <div className="max-w-md mx-auto bg-white/5 backdrop-blur-lg p-6 rounded-3xl shadow-2xl text-white space-y-6 border border-white/10 relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 opacity-10 blur-2xl group-hover:opacity-20 transition duration-500"></div>

            <div className="flex justify-between items-center border-b border-white/20 pb-3 z-10 relative">
              <div>
                <p className="text-xs text-gray-400 uppercase tracking-wide">
                  Selected Plan
                </p>
                <h3 className="text-xl font-semibold">
                  {selectedPlan.planName}
                </h3>
              </div>
              <button
                onClick={() => setSelectedPlan(null)}
                className="text-indigo-400 hover:text-indigo-300 text-sm underline"
              >
                Change Plan
              </button>
            </div>

            {/* Plan Info */}
            <div className="space-y-3 z-10 relative">
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Billing Type</span>
                <span className="capitalize">{billingType}</span>
              </div>

              {billingType === "trial" && selectedPlan?.trialDays && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Trial Days</span>
                  <span>{selectedPlan.trialDays} Days</span>
                </div>
              )}

              {billingType !== "trial" && (
                <>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Base Price</span>
                    <span>
                      ${selectedPrice.toFixed(2)}{" "}
                      <span className="text-xs text-gray-500">
                        ({billingType})
                      </span>
                    </span>
                  </div>
                  {discountApplied && (
                    <div className="flex justify-between text-sm text-green-400">
                      <span>Discount Applied</span>
                      <span>- ${discountCode.toFixed(2)}</span>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Total */}
            <div className="flex justify-between items-center font-bold text-lg border-t border-white/20 pt-4 z-10 relative">
              <span>Total Payable</span>
              <span className="flex items-center gap-1">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5 text-green-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M12 8c1.104 0 2-.896 2-2S13.104 4 12 4s-2 .896-2 2 .896 2 2 2zm0 4c1.104 0 2 .896 2 2s-.896 2-2 2-2-.896-2-2 .896-2 2-2z"
                  />
                </svg>
                ${billingType === "trial" ? "0.00" : finalPrice.toFixed(2)}
              </span>
            </div>

            {/* Pay Button */}
            <div className="pt-4 z-10 relative">
              <button
                onClick={handlePayment}
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl shadow transition duration-300"
              >
                {billingType === "trial"
                  ? "Start Free Trial"
                  : "Proceed to Payment"}
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="max-w-5xl mx-auto mt-10">
        <div className="bg-gray-50 rounded-xl shadow p-6 mb-8">
          <h2 className="text-2xl font-semibold mb-4 text-gray-900">
            Company Payment Info
          </h2>
          <table className="min-w-full table-auto">
            <thead>
              <tr className="bg-gray-200">
                <th className="px-4 py-2 text-left text-gray-800">
                  Transaction ID
                </th>
                <th className="px-4 py-2 text-left text-gray-800">Amount</th>
                <th className="px-4 py-2 text-left text-gray-800">Date</th>
                <th className="px-4 py-2 text-left text-gray-800">Status</th>
                <th className="px-4 py-2 text-left text-gray-800">Actions</th>
              </tr>
            </thead>
            <tbody>
              {companyPayments.map((payment) => (
                <tr key={payment.id} className="border-t hover:bg-gray-100">
                  <td className="px-4 py-2 text-gray-900">
                    {payment.transactionId}
                  </td>
                  <td className="px-4 py-2 text-gray-900">
                    ${payment.amount.toFixed(2)}
                  </td>
                  <td className="px-4 py-2 text-gray-900">
                    {payment.paymentDate}
                  </td>
                  <td className="px-4 py-2">
                    <span
                      className={`px-2 py-1 rounded text-sm ${
                        payment.status === "Completed"
                          ? "bg-green-100 text-green-700"
                          : payment.status === "Pending"
                          ? "bg-yellow-100 text-yellow-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {payment.status}
                    </span>
                  </td>
                  <td className="px-4 py-2">
                    <button
                      onClick={() => openModal(payment._id)}
                      className="bg-red-600 hover:bg-red-500 text-white px-3 py-1 rounded text-sm"
                    >
                      Refund
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Modal */}
        {showModal && (
          <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-60 z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md shadow-lg">
              <h3 className="text-xl font-semibold mb-4 text-gray-900">
                Request Refund
              </h3>
              <form onSubmit={handleRefundSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1 text-gray-800">
                    Reason
                  </label>
                  <textarea
                    value={refundReason}
                    onChange={(e) => setRefundReason(e.target.value)}
                    className="w-full text-black px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="Describe your reason"
                    rows={4}
                  />
                </div>
                <div className="flex justify-end space-x-2">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="px-4 py-2 rounded bg-gray-300 hover:bg-gray-400 text-gray-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded bg-red-600 hover:bg-red-500 text-white"
                  >
                    Submit
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default UpgradePlan;