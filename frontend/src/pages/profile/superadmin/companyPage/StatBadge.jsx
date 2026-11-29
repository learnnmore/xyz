import {
  HiOutlineUserGroup,
  HiOutlineUser,
  HiOutlineOfficeBuilding,
} from "react-icons/hi";

const StatBadge = ({ label, count }) => {
  let icon;
  let bgColor = "bg-page";
  let borderColor = "border-gray-700";

  switch (label.toLowerCase()) {
    case "employees":
      icon = <HiOutlineUserGroup className="text-blue-400" size={20} />;
      borderColor = "border-blue-500";
      break;
    case "managers":
      icon = <HiOutlineUser className="text-green-400" size={20} />;
      borderColor = "border-green-500";
      break;
    case "departments":
      icon = <HiOutlineOfficeBuilding className="text-purple-400" size={20} />;
      borderColor = "border-purple-500";
      break;
    default:
      icon = <HiOutlineUserGroup className="text-secondary" size={20} />;
  }
  return (
    <div
      className={`${bgColor} px-4 py-3 rounded-md text-center border-l-4 ${borderColor} hover:bg-sidebar transition-colors duration-300 fluffy-border`}
    >
      <div className="flex items-center justify-center mb-1">{icon}</div>
      <p className="text-xs text-gray-400 mb-1">{label}</p>
      <p className="font-bold text-lg">{count}</p>
    </div>
  );
};

export default StatBadge;
