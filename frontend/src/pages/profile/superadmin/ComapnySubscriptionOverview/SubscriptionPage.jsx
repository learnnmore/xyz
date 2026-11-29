import SubscriptionHeader from "./SubscriptionHeader";

const SubscriptionPage = () => {
  const handleUpgrade = () => {
    // Logic for opening upgrade modal or redirecting
    console.log("Upgrade Plan clicked");
  };

  return (
    <div className="p-6">
      <SubscriptionHeader
        showUpgradeButton={true}
        onUpgradeClick={handleUpgrade}
      />
    </div>
  );
};

export default SubscriptionPage;
