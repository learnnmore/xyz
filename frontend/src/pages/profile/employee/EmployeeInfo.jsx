import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import SidebarLayoutEmployee from "../../layout/SidebarLayoutEmployee";

const fakeEmployees = [
  {
    _id: "1",
    name: "Alice Johnson",
    employeeId: "EMP1001",
    email: "alice.johnson@example.com",
    phoneNumber: "+1 555 123 4567",
    profileImage: "https://randomuser.me/api/portraits/women/21.jpg",
    summary:
      "Experienced Frontend Developer with a demonstrated history of working in the tech industry. Skilled in React, JavaScript, and UI/UX design.",
    projects: [
      {
        _id: "p1",
        name: "Project Apollo",
        description: "Landing page redesign to improve user engagement and conversion rates.",
        role: "Frontend Developer",
        duration: "Jan 2023 - Apr 2023",
        status: "Completed",
      },
      {
        _id: "p2",
        name: "API Revamp",
        description: "Backend optimization for faster response and scalability.",
        role: "Backend Developer",
        duration: "May 2023 - Present",
        status: "In Progress",
      },
    ],
    address: {
      street: "123 Main St",
      city: "Metropolis",
      state: "NY",
      pincode: "12345",
      country: "USA",
    },
  },
  {
    _id: "2",
    name: "Bob Smith",
    employeeId: "EMP1002",
    email: "bob.smith@example.com",
    phoneNumber: "+1 555 987 6543",
    profileImage: "https://randomuser.me/api/portraits/men/22.jpg",
    summary:
      "Fullstack Developer specializing in mobile and cross-platform applications. Strong focus on performance and usability.",
    projects: [
      {
        _id: "p3",
        name: "Mobile App",
        description: "Cross-platform app development using React Native and backend integration.",
        role: "Fullstack Developer",
        duration: "Feb 2023 - Jul 2023",
        status: "Completed",
      },
    ],
    address: {
      street: "456 Elm St",
      city: "Gotham",
      state: "CA",
      pincode: "54321",
      country: "USA",
    },
  },
];

const EmployeeInfo = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [employee, setEmployee] = useState(
    fakeEmployees.find((emp) => emp._id === id) || fakeEmployees[1]
  );
  const [loading, setLoading] = useState(false);

  if (loading) {
    return (
      <SidebarLayoutEmployee role={"employee"}>
        <div className="p-6 min-h-screen bg-[#0b0e14] text-white">
          Loading employee details...
        </div>
      </SidebarLayoutEmployee>
    );
  }

  if (!employee) return null;

  return (
    <SidebarLayoutEmployee role={"employee"}>
      <div className="p-6 min-h-screen bg-[#0b0e14] text-white max-w-4xl mx-auto">
        <button
          onClick={() => navigate(-1)}
          className="mb-6 text-sm text-blue-400 hover:underline"
        >
          ← Back to list
        </button>

        {/* Header */}
        <div className="flex flex-col sm:flex-row items-center gap-8 mb-8 border-b border-gray-700 pb-6">
          <img
            src={employee.profileImage || "/default-profile.png"}
            alt={employee.name}
            className="w-32 h-32 rounded-full border-4 border-blue-600 object-cover shadow-lg"
          />
          <div className="flex-1">
            <h1 className="text-4xl font-bold mb-1">{employee.name}</h1>
            <p className="text-gray-400 text-lg mb-2">Employee ID: {employee.employeeId}</p>
            <p className="text-gray-300 italic max-w-lg">{employee.summary}</p>

            {/* Contact info */}
            <div className="mt-4 flex flex-col sm:flex-row sm:gap-6 text-gray-300">
              <div className="flex items-center gap-2">
                <svg
                  className="w-5 h-5 text-blue-400"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M16 12H8m8 0a4 4 0 11-8 0 4 4 0 018 0z"
                  ></path>
                </svg>
                <a href={`mailto:${employee.email}`} className="hover:underline">
                  {employee.email}
                </a>
              </div>
              <div className="flex items-center gap-2 mt-2 sm:mt-0">
                <svg
                  className="w-5 h-5 text-blue-400"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3 10h1l2 4 4-8 5 10h3"
                  ></path>
                </svg>
                <a href={`tel:${employee.phoneNumber}`} className="hover:underline">
                  {employee.phoneNumber}
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Projects */}
        <section className="mb-10">
          <h2 className="text-3xl font-semibold mb-5 border-b border-gray-700 pb-2">
            Projects
          </h2>
          {employee.projects && employee.projects.length > 0 ? (
            <div className="space-y-6">
              {employee.projects.map((project) => (
                <div
                  key={project._id}
                  className="bg-gray-800 p-5 rounded-lg shadow-md border border-gray-700"
                >
                  <h3 className="text-xl font-semibold mb-1">{project.name}</h3>
                  <p className="text-gray-300 mb-2">{project.description}</p>
                  <div className="flex flex-wrap gap-4 text-gray-400 text-sm">
                    <span>
                      <strong>Role:</strong> {project.role}
                    </span>
                    <span>
                      <strong>Duration:</strong> {project.duration || "N/A"}
                    </span>
                    <span>
                      <strong>Status:</strong>{" "}
                      <span
                        className={
                          project.status === "Completed"
                            ? "text-green-400"
                            : project.status === "In Progress"
                            ? "text-yellow-400"
                            : "text-gray-400"
                        }
                      >
                        {project.status}
                      </span>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="italic text-gray-500">No project details available.</p>
          )}
        </section>

        {/* Address & Other Details */}
        <section>
          <h2 className="text-3xl font-semibold mb-5 border-b border-gray-700 pb-2">
            Contact & Location
          </h2>
          <div className="bg-gray-800 p-5 rounded-lg border border-gray-700 shadow-md text-gray-300 max-w-md">
            <p>
              <strong>Address:</strong>
              <br />
              {employee.address?.street}
              <br />
              {employee.address?.city}, {employee.address?.state} -{" "}
              {employee.address?.pincode}
              <br />
              {employee.address?.country}
            </p>
          </div>
        </section>
      </div>
    </SidebarLayoutEmployee>
  );
};

export default EmployeeInfo;
