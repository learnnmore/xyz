import { Link } from "react-router-dom";

const Plan = () => {
  const subscription = {
    name: "Pro Plan",
    features: ["10 Users", "Priority Support", "Advanced Analytics"],
    startDate: "2024-05-01",
    endDate: "2025-05-15",
    status: "Active",
  };

  const today = new Date();
  const end = new Date(subscription.endDate);

  const timeDiff = end.getTime() - today.getTime();

  const daysLeft = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));

  const showExpiryWarning = daysLeft <= 10;

  return (
    <div className="bg-gradient-to-br from-black via-gray-900 to-black text-white p-6">
      <div className="max-w-xl mx-auto mt-10 p-6 rounded-lg shadow-md ">
        <h1 className="text-2xl font-bold mb-4">Current Subscription Plan</h1>

        <div className="border p-4 rounded-2xl shadow-2xl mb-4 bg-gradient-to-br from-black via-gray-700 to-black border-gray-700 text-white p-6">
          <h2 className="text-xl font-semibold">{subscription.name}</h2>
          <p className="text-sm text-gray-200">
            Status: <span className="font-medium">{subscription.status}</span>
          </p>
          <p className="text-sm text-gray-200">
            Start Date: {subscription.startDate}
          </p>
          <p className="text-sm text-gray-200">
            End Date: {subscription.endDate}
          </p>
          <ul className="list-disc list-inside mt-2 text-sm">
            {subscription.features.map((feature, idx) => (
              <li key={idx}>{feature}</li>
            ))}
          </ul>

          {showExpiryWarning && (
            <p className="mt-3 text-yellow-700 bg-yellow-100 border-l-4 border-yellow-500 p-2 rounded">
              Your plan will expire in {daysLeft} day{daysLeft !== 1 ? "s" : ""}
              . Please renew to avoid interruption.
            </p>
          )}
        </div>

        <div className="flex gap-4">
          <Link to="/company/upgrade-plan" >
          <button className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
            Upgrade Plan
          </button></Link>

          <Link to="/company/expired-plan">
          <button className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">
            Renew Plan
          </button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Plan;
