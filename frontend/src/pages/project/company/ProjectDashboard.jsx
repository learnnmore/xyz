import React, { useState } from "react";
import HeaderBar from "./HeaderBar";
import FilterSidebar from "./FilterSidebar";
import AddProjectModal from "./AddProjectModal";
import ProjectTables from "./ProjectTables";
import AddEditMilestoneModal from "./AddEditMilestoneModal";
import CompanyWorkflowBuilder from "./CompanyWorkflowBuilder";
import RoleTreeView from "./RoleTreeView";


const projectHierarchies = {
  "Payroll System": {
    id: 1,
    role: "Project Head",
    name: "Amit Patel",
    children: [
      {
        id: 2,
        role: "Project Manager",
        name: "John Doe",
        children: [
          { id: 3, role: "Team Lead", name: "Jane Smith", children: [] },
        ],
      },
    ],
  },
  "HR Letter Automation": {
    id: 4,
    role: "Project Head",
    name: "Neha Sharma",
    children: [
      {
        id: 5,
        role: "Project Manager",
        name: "Ravi Kumar",
        children: [],
      },
    ],
  },
};


const mockTasks = [
  {
    id: 1,
    name: "Design login UI",
    project: "BGT People",
    assignee: "Ayush",
    dueDate: "2025-06-10",
    status: "In Progress",
    priority: "High",
  },
  {
    id: 2,
    name: "API Integration",
    project: "HR Panel",
    assignee: "Muskan",
    dueDate: "2025-06-12",
    status: "Pending",
    priority: "Medium",
  },
];

const ProjectDashboard = () => {
  const [showModal, setShowModal] = useState(false);
  const [tasks, setTasks] = useState(mockTasks);
  const [showMilestoneModal, setShowMilestoneModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  const handleEditClick = (task) => {
    setEditingTask(task);
    setShowMilestoneModal(true);
  };

  const handleSaveMilestone = (updatedTask) => {
    if (updatedTask.id) {
      // Update existing task
      setTasks((prev) =>
        prev.map((t) => (t.id === updatedTask.id ? updatedTask : t))
      );
    } else {
      // Add new task, assign new id
      const newTask = {
        ...updatedTask,
        id: tasks.length ? Math.max(...tasks.map((t) => t.id)) + 1 : 1,
      };
      setTasks((prev) => [...prev, newTask]);
    }
  };

  const [selectedProject, setSelectedProject] = useState(null);

  const handleProjectClick = (projectName) => {
    setSelectedProject(projectName);
  };


  return (
    <div className="flex min-h-screen bg-gray-950 text-white">
      <FilterSidebar />
      <main className="flex-1 p-6 space-y-10">
        <HeaderBar onAddProject={() => setShowModal(true)} />

        {/* === Project Section === */}
        <section>
          <h2 className="text-2xl font-bold mb-4">My Projects</h2>
          <ProjectTables  onProjectClick={handleProjectClick} />
            {selectedProject && (
        <div className="mt-6">
          <h2 className="text-white text-lg mb-2">
            Hierarchy for {selectedProject}
          </h2>
          <RoleTreeView
            data={projectHierarchies[selectedProject]}
          />
        </div>
      )}
        </section>

        {/* === Task Section === */}
        <section>
          <div className="flex flex-col md:flex-row justify-between items-center mb-4 gap-4">
            <h2 className="text-2xl font-bold">Tasks</h2>
            <div className="flex flex-wrap gap-2">
              {/* Filters unchanged */}
              <select className="bg-gray-800 text-white p-2 rounded text-sm">
                <option>All Projects</option>
              </select>
              <select className="bg-gray-800 text-white p-2 rounded text-sm">
                <option>All Assignees</option>
              </select>
              <select className="bg-gray-800 text-white p-2 rounded text-sm">
                <option>Status</option>
                <option>Pending</option>
                <option>In Progress</option>
                <option>Completed</option>
              </select>
              <select className="bg-gray-800 text-white p-2 rounded text-sm">
                <option>Priority</option>
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
              </select>
            </div>
          </div>

          {/* Tasks Table */}
          <div className="overflow-x-auto rounded-lg shadow">
            <table className="min-w-full bg-gray-900 text-white table-auto">
              <thead className="bg-gray-800 text-sm uppercase text-gray-300">
                <tr>
                  <th className="p-3"><input type="checkbox" /></th>
                  <th className="p-3 text-left">Task Name</th>
                  <th className="p-3 text-left">Project</th>
                  <th className="p-3 text-left">Assignee</th>
                  <th className="p-3 text-left">Due Date</th>
                  <th className="p-3 text-left">Status</th>
                  <th className="p-3 text-left">Priority</th>
                  <th className="p-3 text-left">Actions</th>
                </tr>
              </thead>
              <tbody>
                {tasks.map((task) => (
                  <tr
                    key={task.id}
                    className="border-t border-gray-800 hover:bg-gray-800"
                  >
                    <td className="p-3">
                      <input type="checkbox" />
                    </td>
                    <td className="p-3">{task.name}</td>
                    <td className="p-3">{task.project}</td>
                    <td className="p-3">{task.assignee}</td>
                    <td className="p-3">{task.dueDate}</td>
                    <td className="p-3">
                      <span
                        className={`px-2 py-1 rounded-full text-xs ${
                          task.status === "Pending"
                            ? "bg-yellow-600"
                            : task.status === "In Progress"
                            ? "bg-blue-600"
                            : "bg-green-600"
                        }`}
                      >
                        {task.status}
                      </span>
                    </td>
                    <td className="p-3">
                      <span
                        className={`px-2 py-1 rounded-full text-xs ${
                          task.priority === "High"
                            ? "bg-red-600"
                            : task.priority === "Medium"
                            ? "bg-orange-600"
                            : "bg-green-700"
                        }`}
                      >
                        {task.priority}
                      </span>
                    </td>
                    <td className="p-3 space-x-2">
                      <button
                        className="text-sm text-blue-400 hover:underline"
                        onClick={() => handleEditClick(task)}
                      >
                        Edit
                      </button>
                      <button className="text-sm text-red-400 hover:underline">
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Bulk Actions & Export unchanged */}
          <div className="flex justify-between items-center mt-4">
            <div className="space-x-2">
              <button className="bg-gray-700 px-4 py-2 rounded text-sm hover:bg-gray-600">
                Bulk Update
              </button>
              <button className="bg-gray-700 px-4 py-2 rounded text-sm hover:bg-gray-600">
                Mark Completed
              </button>
            </div>
            <div className="space-x-2">
              <button className="bg-green-600 px-4 py-2 rounded text-sm hover:bg-green-700">
                Export CSV
              </button>
              <button className="bg-blue-600 px-4 py-2 rounded text-sm hover:bg-blue-700">
                Export Excel
              </button>
            </div>

           
          </div>

        </section>
      </main>

      <AddProjectModal isOpen={showModal} onClose={() => setShowModal(false)} />

        {/* <CompanyWorkflowBuilder/> */}
      {/* Milestone add/edit modal */}
      <AddEditMilestoneModal
        isOpen={showMilestoneModal}
        onClose={() => setShowMilestoneModal(false)}
        onSave={handleSaveMilestone}
        initialData={editingTask}
      />
    </div>
  );
};

export default ProjectDashboard;
