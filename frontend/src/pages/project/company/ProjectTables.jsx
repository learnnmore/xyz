import React, { useState, useEffect } from "react";
import { Pencil, Trash2 } from "lucide-react";
import axiosInstanceManager from "../../../components/ui/reusable/axiosInstanceManager";
import { useNavigate } from "react-router-dom";

const ProjectTables = () => {
  const navigate = useNavigate();

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
  });

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);

  const limit = 10; //  Number of projects per page

  const fetchProjects = async (page = 1) => {
    setLoading(true);
    try {
      const res = await axiosInstanceManager.get(
        `/project/get-all?page=${page}&limit=${limit}`,
        {
          withCredentials: true,
        }
      );
      setProjects(res.data.projects);
      setPagination(res.data.pagination);
    } catch (err) {
      console.error("Failed to fetch projects", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      await axiosInstanceManager.delete(
        `/project/delete-project/${selectedProject._id}`,
        { withCredentials: true }
      );
      fetchProjects(pagination.currentPage); // refetch same page
      setDeleteModalOpen(false);
    } catch (error) {
      console.error("Failed to delete project", error);
    }
  };

  useEffect(() => {
    fetchProjects(pagination.currentPage);
  }, [pagination.currentPage]);

  const goToPage = (pageNum) => {
    if (pageNum >= 1 && pageNum <= pagination.totalPages) {
      setPagination((prev) => ({ ...prev, currentPage: pageNum }));
    }
  };

  if (loading) {
    return <div className="text-white p-4">Loading projects...</div>;
  }

  return (
    <div className="bg-gray-900 rounded-xl shadow-md overflow-x-auto">
      {deleteModalOpen && selectedProject && (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center">
          <div className="bg-gray-800 p-6 rounded-xl text-white w-full max-w-md shadow-lg">
            <h2 className="text-xl font-semibold mb-4">Delete Project</h2>
            <p className="mb-6">
              Are you sure you want to delete{" "}
              <strong>{selectedProject.name}</strong>?
            </p>
            <div className="flex justify-end gap-4">
              <button
                className="bg-gray-600 hover:bg-gray-700 px-4 py-2 rounded"
                onClick={() => setDeleteModalOpen(false)}
              >
                Cancel
              </button>
              <button
                className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded"
                onClick={handleDelete}
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}

      <table className="w-full text-left text-sm">
        <thead className="bg-gray-800 text-gray-400">
          <tr>
            <th className="p-4">Project Name</th>
            <th className="p-4">Status</th>
            <th className="p-4">Start Date</th>
            <th className="p-4">End Date</th>
            <th className="p-4">Progress</th>
            <th className="p-4">Actions</th>
          </tr>
        </thead>
        <tbody className="text-gray-200">
          {projects.map((project, i) => (
            <tr
              key={i}
              className="border-b border-gray-800 hover:bg-gray-800 transition"
            >
              <td
                className="p-4 font-medium text-blue-400 cursor-pointer hover:underline"
                onClick={() =>
                  navigate(`/manager-project/project-details`, {
                    state: { project },
                  })
                }
              >
                {project?.name}
              </td>
              <td className="p-4">{project?.status}</td>
              <td className="p-4">
                {project?.startDate?.slice(0, 10) || "not updated"}
              </td>
              <td className="p-4">
                {project?.endDate?.slice(0, 10) || "not updated"}
              </td>
              <td className="p-4">
                <div className="w-full bg-gray-700 h-2 rounded-full">
                  <div
                    className={`h-2 rounded-full ${
                      project?.progress === 100 ? "bg-green-500" : "bg-blue-500"
                    }`}
                    style={{ width: `${project.progress}%` }}
                  ></div>
                </div>
              </td>
              <td className="p-4 flex gap-3">
                <button
                  onClick={() =>
                    navigate(`/manager-project/edit-project`, {
                      state: { project },
                    })
                  }
                  className="hover:text-yellow-400"
                >
                  <Pencil size={16} />
                </button>

                <button
                  onClick={() => {
                    setSelectedProject(project);
                    setDeleteModalOpen(true);
                  }}
                  className="hover:text-red-500"
                >
                  <Trash2 size={16} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* ✅ Pagination Controls */}
      <div className="p-4 flex justify-between items-center text-sm text-gray-300">
        <span>
          Page {pagination.currentPage} of {pagination.totalPages}
        </span>
        <div className="space-x-2">
          <button
            disabled={pagination.currentPage === 1}
            onClick={() => goToPage(pagination.currentPage - 1)}
            className="px-3 py-1 bg-gray-700 rounded hover:bg-gray-600 disabled:opacity-40"
          >
            Prev
          </button>
          <button
            disabled={pagination.currentPage === pagination.totalPages}
            onClick={() => goToPage(pagination.currentPage + 1)}
            className="px-3 py-1 bg-gray-700 rounded hover:bg-gray-600 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProjectTables;
