import LimitNotice from "./LimitNotice";

const Manager = () => {
  const currentManagerCount = 10;
  const ManagerLimit = 10;
  return (
    <div className="p-6">
      <h2 className="text-2xl font-semibold mb-4">Manager</h2>
      <LimitNotice
        type="Manager"
        currentCount={currentManagerCount}
        limit={ManagerLimit}
      ></LimitNotice>
    </div>
  );
};

export default Manager;
