import { useState } from "react";
import { Menu, X } from "lucide-react";

export default function SidebarForOnboarding({ children, step }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="flex bg-gradient-to-br from-black via-[#111827] to-black text-white min-h-screen h-screen overflow-hidden">
      {/* Sidebar */}
      <aside
        className={`bg-[#1f1f1f] w-72 p-6 shadow-lg transition-transform duration-300 z-50
          fixed md:static top-0 left-0 h-screen
          ${isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}`}
      >
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl flex gap-4 items-center font-extrabold text-blue-600 sm:ml-2">
            <img
              src={"/photo2.png"}
              alt="Profile"
              className="w-12 h-12 rounded-full border-2 border-gray-700"
            />
            BGTPeople
          </h1>

          <button className="md:hidden" onClick={() => setIsOpen(false)}>
            <X className="text-white" />
          </button>
        </div>

        {/* Profile Section */}
        {/* <div className="flex items-center gap-4 mb-8"> */}
        {/* <img
            src="https://i.pravatar.cc/60"
            alt="Profile"
            className="w-12 h-12 rounded-full"
          /> */}
        {/* <div> */}
        {/* <p className="font-semibold text-base">Name</p>
            <p className="text-sm text-gray-500">Admin</p> */}
        {/* </div> */}
        {/* </div> */}

        {/* Navigation */}
        <nav className="space-y-2 text-[15px] font-medium">
          <p
            className={`flex items-center gap-2 px-4 py-2 rounded-md transition-all duration-300 
       ${
         step == 0
           ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold shadow-md border-l-4 border-white"
           : "hover:text-red-600 text-gray-100"
       }`}
          >
            Personal information
          </p>

          <p
            className={`flex items-center gap-2 px-4 py-2 rounded-md transition-all duration-300 
       ${
         step == 1
           ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold shadow-md border-l-4 border-white"
           : "hover:text-red-600 text-gray-300"
       }`}
          >
            Employee Addrerss
          </p>

          <p
            className={`flex items-center gap-2 px-4 py-2 rounded-md transition-all duration-300 
       ${
         step == 2
           ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold shadow-md border-l-4 border-white"
           : "hover:text-red-600 text-gray-300"
       }`}
          >
            Emergency contact
          </p>

          <p
            className={`flex items-center gap-2 px-4 py-2 rounded-md transition-all duration-300 
       ${
         step == 3
           ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold shadow-md border-l-4 border-white"
           : "hover:text-red-600 text-gray-300"
       }`}
          >
            Security
          </p>

          <p
            className={`flex items-center gap-2 px-4 py-2 rounded-md transition-all duration-300 
       ${
         step == 4
           ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold shadow-md border-l-4 border-white"
           : "hover:text-red-600 text-gray-300"
       }`}
          >
            Work info
          </p>

          <p
            className={`flex items-center gap-2 px-4 py-2 rounded-md transition-all duration-300 
       ${
         step == 5
           ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold shadow-md border-l-4 border-white"
           : "hover:text-red-600 text-gray-300"
       }`}
          >
            Documents
          </p>
        </nav>
      </aside>

      {/* Content Area */}
      <main className="flex-1 md:ml-2 px-4 md:px-4 w-full h-screen overflow-y-auto">
        {/* Topbar for mobile */}
        <div className="md:hidden flex justify-between items-center mb-4">
          <h2 className="text-xl p-2 flex justify-center items-center gap-2 mt-2 font-bold text-blue-500">
            <img
              src={"/photo2.png"}
              alt="Profile"
              className="w-12 h-12 rounded-full border-2 border-gray-700"
            />
            BGTPeople
          </h2>
          <button onClick={() => setIsOpen(true)}>
            <Menu />
          </button>
        </div>

        {children}
      </main>
    </div>
  );
}
