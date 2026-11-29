import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import SidebarLayoutEmployee from "../../layout/SidebarLayoutEmployee";
import {
  Star,
  StarOff,
  Search,
  Users,
  Filter,
  MapPin,
  Briefcase,
  Mail,
  Phone,
  Calendar,
  TrendingUp,
  Award,
  Clock,
  UserCheck,
  UserX,
  Building2,
  Sparkles,
} from "lucide-react";

const fakeEmployees = [
  {
    _id: "e1",
    name: "Muskan Bharti",
    employeeId: "EMP1001",
    profileImage: "https://randomuser.me/api/portraits/women/21.jpg",
    managerId: "m1",
    managerName: "Manager One",
    department: "Frontend Development",
    position: "Senior Frontend Developer",
    status: "active", // active, inactive, on_leave
    joinDate: "2023-01-15",
    email: "muskan.bharti@company.com",
    phone: "+91 98765 43210",
    location: "Mumbai, India",
    projects: [
      {
        _id: "p1",
        name: "E-Commerce Platform",
        description: "Client website development",
        role: "Frontend Lead",
        progress: 85,
      },
      {
        _id: "p2",
        name: "Mobile App",
        description: "React Native development",
        role: "UI/UX Developer",
        progress: 60,
      },
    ],
    skills: ["React", "TypeScript", "Next.js", "Tailwind CSS", "Figma"],
    address: {
      street: "123 Tech Park",
      city: "Mumbai",
      state: "Maharashtra",
      pincode: "400001",
    },
    achievements: ["Employee of the Month - March 2024", "Best UI Award 2023"],
    attendance: 95,
    performance: 92,
  },
  {
    _id: "e2",
    name: "Rahul Sharma",
    employeeId: "EMP1002",
    profileImage: "https://randomuser.me/api/portraits/men/22.jpg",
    managerId: "m1",
    managerName: "Manager One",
    department: "Backend Development",
    position: "Backend Developer",
    status: "active",
    joinDate: "2023-03-20",
    email: "rahul.sharma@company.com",
    phone: "+91 98765 43211",
    location: "Delhi, India",
    projects: [
      {
        _id: "p3",
        name: "API Gateway",
        description: "Backend API development",
        role: "Backend Developer",
        progress: 90,
      },
    ],
    skills: ["Node.js", "Express", "MongoDB", "Redis", "Docker"],
    address: {
      street: "456 Innovation Hub",
      city: "Delhi",
      state: "Delhi",
      pincode: "110001",
    },
    achievements: ["Fastest Bug Fixer Award"],
    attendance: 88,
    performance: 85,
  },
  {
    _id: "e3",
    name: "Priya Patel",
    employeeId: "EMP2001",
    profileImage: "https://randomuser.me/api/portraits/women/23.jpg",
    managerId: "m2",
    managerName: "Manager Two",
    department: "Full Stack Development",
    position: "Full Stack Developer",
    status: "on_leave",
    joinDate: "2023-06-10",
    email: "priya.patel@company.com",
    phone: "+91 98765 43212",
    location: "Bangalore, India",
    projects: [
      {
        _id: "p4",
        name: "CRM System",
        description: "Customer relationship management",
        role: "Full Stack Developer",
        progress: 75,
      },
    ],
    skills: ["React", "Node.js", "PostgreSQL", "AWS", "GraphQL"],
    address: {
      street: "789 Startup Valley",
      city: "Bangalore",
      state: "Karnataka",
      pincode: "560001",
    },
    achievements: ["Innovation Award 2024"],
    attendance: 92,
    performance: 88,
  },
  {
    _id: "e4",
    name: "Amit Kumar",
    employeeId: "EMP2002",
    profileImage: "https://randomuser.me/api/portraits/men/24.jpg",
    managerId: "m2",
    managerName: "Manager Two",
    department: "DevOps",
    position: "DevOps Engineer",
    status: "active",
    joinDate: "2023-08-05",
    email: "amit.kumar@company.com",
    phone: "+91 98765 43213",
    location: "Pune, India",
    projects: [
      {
        _id: "p5",
        name: "CI/CD Pipeline",
        description: "Infrastructure automation",
        role: "DevOps Lead",
        progress: 95,
      },
    ],
    skills: ["Docker", "Kubernetes", "Jenkins", "Terraform", "AWS"],
    address: {
      street: "321 Cloud Street",
      city: "Pune",
      state: "Maharashtra",
      pincode: "411001",
    },
    achievements: ["Infrastructure Excellence Award"],
    attendance: 96,
    performance: 94,
  },
];

const Favorites = () => {
  const navigate = useNavigate();
  const [searchId, setSearchId] = useState("");
  const [favorites, setFavorites] = useState([]);
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterDepartment, setFilterDepartment] = useState("all");
  const [viewMode, setViewMode] = useState("grid"); // grid, list
  const [sortBy, setSortBy] = useState("name"); // name, department, performance, joinDate

  const filteredEmployees = useMemo(() => {
    let filtered = fakeEmployees;

    // Search filter
    if (searchId.trim()) {
      filtered = filtered.filter(
        (emp) =>
          emp.name.toLowerCase().includes(searchId.toLowerCase()) ||
          emp.employeeId.toLowerCase().includes(searchId.toLowerCase()) ||
          emp.department.toLowerCase().includes(searchId.toLowerCase())
      );
    }

    // Status filter
    if (filterStatus !== "all") {
      filtered = filtered.filter((emp) => emp.status === filterStatus);
    }

    // Department filter
    if (filterDepartment !== "all") {
      filtered = filtered.filter((emp) => emp.department === filterDepartment);
    }

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "name":
          return a.name.localeCompare(b.name);
        case "department":
          return a.department.localeCompare(b.department);
        case "performance":
          return b.performance - a.performance;
        case "joinDate":
          return new Date(a.joinDate) - new Date(b.joinDate);
        default:
          return 0;
      }
    });

    return filtered;
  }, [searchId, filterStatus, filterDepartment, sortBy]);

  const groupedByManager = useMemo(() => {
    const group = {};
    filteredEmployees.forEach((emp) => {
      if (!group[emp.managerId])
        group[emp.managerId] = { managerName: emp.managerName, employees: [] };
      group[emp.managerId].employees.push(emp);
    });
    return group;
  }, [filteredEmployees]);

  const toggleFavorite = (empId) => {
    setFavorites((prev) =>
      prev.includes(empId)
        ? prev.filter((id) => id !== empId)
        : [...prev, empId]
    );
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "active":
        return "bg-green-500";
      case "inactive":
        return "bg-red-500";
      case "on_leave":
        return "bg-yellow-500";
      default:
        return "bg-gray-500";
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case "active":
        return "Active";
      case "inactive":
        return "Inactive";
      case "on_leave":
        return "On Leave";
      default:
        return "Unknown";
    }
  };

  const departments = [...new Set(fakeEmployees.map((emp) => emp.department))];

  return (
    <SidebarLayoutEmployee>
      <div className="p-6 min-h-screen bg-gradient-to-br from-[#0b0e14] via-[#0f1419] to-[#0b0e14] rounded-md text-white max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-gradient-to-r from-gray-600 to-gray-800 rounded-xl">
                <Users size={32} className="text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-400 to-gray-300 bg-clip-text text-transparent">
                  Team Directory
                </h1>
                <p className="text-gray-400 mt-1">
                  Discover and connect with your colleagues
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() =>
                  setViewMode(viewMode === "grid" ? "list" : "grid")
                }
                className="p-2 bg-gray-800 rounded-lg hover:bg-gray-700 transition"
                title={`Switch to ${
                  viewMode === "grid" ? "list" : "grid"
                } view`}
              >
                <Users size={20} />
              </button>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="relative">
              <Search
                className="absolute top-3 left-3 text-gray-500"
                size={18}
              />
              <input
                type="text"
                placeholder="Search employees..."
                value={searchId}
                onChange={(e) => setSearchId(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-gray-900 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
              />
            </div>

            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 py-3 rounded-xl bg-gray-900 border border-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="on_leave">On Leave</option>
            </select>

            <select
              value={filterDepartment}
              onChange={(e) => setFilterDepartment(e.target.value)}
              className="px-4 py-3 rounded-xl bg-gray-900 border border-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Departments</option>
              {departments.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-4 py-3 rounded-xl bg-gray-900 border border-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="name">Sort by Name</option>
              <option value="department">Sort by Department</option>
              <option value="performance">Sort by Performance</option>
              <option value="joinDate">Sort by Join Date</option>
            </select>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-sidebar-dark border border-gray-600 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Total Employees</p>
                <p className="text-2xl font-bold">{fakeEmployees.length}</p>
              </div>
              <Users size={24} className="text-blue-400" />
            </div>
          </div>
          <div className="bg-sidebar-dark border border-gray-600 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Active</p>
                <p className="text-2xl font-bold">
                  {
                    fakeEmployees.filter((emp) => emp.status === "active")
                      .length
                  }
                </p>
              </div>
              <UserCheck size={24} className="text-green-200" />
            </div>
          </div>
          {/* <div className="bg-gradient-to-r from-yellow-600 to-yellow-700 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-yellow-200 text-sm">On Leave</p>
                <p className="text-2xl font-bold">
                  {
                    fakeEmployees.filter((emp) => emp.status === "on_leave")
                      .length
                  }
                </p>
              </div>
              <Clock size={24} className="text-yellow-200" />
            </div>
          </div> */}
          <div className="bg-sidebar-dark border border-gray-600 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-200 text-sm">Departments</p>
                <p className="text-2xl font-bold">{departments.length}</p>
              </div>
              <Building2 size={24} className="text-purple-200" />
            </div>
          </div>
        </div>

        {Object.keys(groupedByManager).length === 0 && (
          <div className="text-center py-12">
            <Users size={64} className="mx-auto text-gray-600 mb-4" />
            <p className="text-gray-500 text-lg">
              No employees found matching your criteria.
            </p>
          </div>
        )}

        {/* Employee Cards */}
        {Object.entries(groupedByManager).map(([managerId, group]) => (
          <div key={managerId} className="mb-12">
            <div className="flex items-center gap-3 mb-6">
              <h2 className="text-2xl font-bold text-blue-300 flex items-center gap-2">
                <Sparkles size={24} />
                {group.managerName}'s Team
              </h2>
              <span className="px-3 py-1 bg-blue-900 text-blue-300 rounded-full text-sm">
                {group.employees.length} members
              </span>
            </div>

            <div
              className={`grid gap-6 ${
                viewMode === "grid"
                  ? "sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4"
                  : "grid-cols-1"
              }`}
            >
              {group.employees.map((emp) => (
                <div
                  key={emp._id}
                  className={`bg-gradient-to-br from-[#12161c] to-[#1a1f2e] rounded-2xl p-6 cursor-pointer shadow-xl border border-gray-700 transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl hover:border-blue-500/50 group ${
                    viewMode === "list" ? "flex items-center gap-4" : ""
                  }`}
                  onClick={() => navigate(`/employee-details/${emp._id}`)}
                >
                  {viewMode === "grid" ? (
                    <div className="flex flex-col items-center text-center">
                      <div className="relative mb-4">
                        <img
                          src={emp.profileImage}
                          alt={emp.name}
                          className="w-28 h-28 rounded-full object-cover border-4 border-blue-600 shadow-lg group-hover:border-purple-500 transition-all duration-300"
                        />
                        <div
                          className={`absolute -bottom-2 -right-2 w-6 h-6 rounded-full ${getStatusColor(
                            emp.status
                          )} border-2 border-gray-900`}
                        ></div>
                      </div>

                      <h3 className="font-bold text-lg text-white mb-1 group-hover:text-blue-400 transition">
                        {emp.name}
                      </h3>
                      <p className="text-sm text-gray-400 mb-2">
                        {emp.employeeId}
                      </p>
                      <p className="text-xs text-blue-300 mb-3">
                        {emp.position}
                      </p>

                      <div className="flex items-center gap-2 mb-3">
                        <MapPin size={14} className="text-gray-500" />
                        <span className="text-xs text-gray-500">
                          {emp.location}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 mb-4">
                        <div className="flex items-center gap-1">
                          <TrendingUp size={14} className="text-green-400" />
                          <span className="text-xs text-green-400">
                            {emp.performance}%
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock size={14} className="text-blue-400" />
                          <span className="text-xs text-blue-400">
                            {emp.attendance}%
                          </span>
                        </div>
                      </div>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleFavorite(emp._id);
                        }}
                        className={`w-10 h-10 rounded-full flex justify-center items-center text-white transition-all duration-300 ${
                          favorites.includes(emp._id)
                            ? "bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 shadow-lg"
                            : "bg-gray-700 hover:bg-gray-600 hover:scale-110"
                        }`}
                        title={
                          favorites.includes(emp._id)
                            ? "Remove from favorites"
                            : "Add to favorites"
                        }
                      >
                        {favorites.includes(emp._id) ? (
                          <Star size={18} />
                        ) : (
                          <StarOff size={18} />
                        )}
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-4 w-full">
                      <div className="relative">
                        <img
                          src={emp.profileImage}
                          alt={emp.name}
                          className="w-16 h-16 rounded-full object-cover border-2 border-blue-600"
                        />
                        <div
                          className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full ${getStatusColor(
                            emp.status
                          )} border border-gray-900`}
                        ></div>
                      </div>

                      <div className="flex-1">
                        <h3 className="font-bold text-lg text-white">
                          {emp.name}
                        </h3>
                        <p className="text-sm text-gray-400">
                          {emp.employeeId}
                        </p>
                        <p className="text-xs text-blue-300">{emp.position}</p>
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="text-center">
                          <p className="text-xs text-gray-500">Performance</p>
                          <p className="text-sm font-semibold text-green-400">
                            {emp.performance}%
                          </p>
                        </div>
                        <div className="text-center">
                          <p className="text-xs text-gray-500">Attendance</p>
                          <p className="text-sm font-semibold text-blue-400">
                            {emp.attendance}%
                          </p>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFavorite(emp._id);
                          }}
                          className={`w-8 h-8 rounded-full flex justify-center items-center text-white transition ${
                            favorites.includes(emp._id)
                              ? "bg-yellow-500 hover:bg-yellow-600"
                              : "bg-gray-700 hover:bg-gray-600"
                          }`}
                        >
                          {favorites.includes(emp._id) ? (
                            <Star size={14} />
                          ) : (
                            <StarOff size={14} />
                          )}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}

        {/* Favorites Section */}
        {favorites.length > 0 && (
          <div className="mt-12 border-t border-gray-700 pt-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-lg">
                <Star size={24} className="text-white" />
              </div>
              <h2 className="text-2xl font-bold text-yellow-400">
                My Favorites
              </h2>
              <span className="px-3 py-1 bg-yellow-900 text-yellow-300 rounded-full text-sm">
                {favorites.length} saved
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {favorites.map((favId) => {
                const favEmp = fakeEmployees.find((e) => e._id === favId);
                if (!favEmp) return null;
                return (
                  <div
                    key={favEmp._id}
                    className="bg-gradient-to-br from-[#1a1f2e] to-[#23293a] rounded-xl p-4 flex items-center gap-4 cursor-pointer shadow-lg border border-gray-700 hover:scale-[1.02] hover:border-yellow-500/50 transition-all duration-300"
                    onClick={() => navigate(`/employee-details/${favEmp._id}`)}
                    title={`View ${favEmp.name} details`}
                  >
                    <img
                      src={favEmp.profileImage}
                      alt={favEmp.name}
                      className="w-16 h-16 rounded-full object-cover border-2 border-yellow-500"
                    />
                    <div className="flex-1">
                      <h3 className="font-bold text-white">{favEmp.name}</h3>
                      <p className="text-sm text-gray-400">
                        {favEmp.employeeId}
                      </p>
                      <p className="text-xs text-yellow-300">
                        {favEmp.position}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center gap-1 mb-1">
                        <TrendingUp size={12} className="text-green-400" />
                        <span className="text-xs text-green-400">
                          {favEmp.performance}%
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock size={12} className="text-blue-400" />
                        <span className="text-xs text-blue-400">
                          {favEmp.attendance}%
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </SidebarLayoutEmployee>
  );
};

export default Favorites;
