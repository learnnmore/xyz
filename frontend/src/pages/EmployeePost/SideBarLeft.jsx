const SidebarLeft = () => {
  return (
    <div className="bg-gray-800 text-white rounded-xl shadow p-4 w-64">
      <img
        src="https://via.placeholder.com/100"
        alt="Profile"
        className="w-24 h-24 mx-auto rounded-full"
      />
      <h2 className="mt-4 text-center font-semibold text-lg">Rishav Raj</h2>
      <p className="text-center text-sm text-gray-200">
        Software Engineer || DSA || C++ || MERN Developer || Problem Solver ||
        Web Application Tester
      </p>
      <p className="text-center mt-2 text-sm text-blue-600 font-medium">
        Followers: 471
      </p>
    </div>
  );
};

export default SidebarLeft;
