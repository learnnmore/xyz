import React from "react";
import { Droppable, Draggable } from "@hello-pangea/dnd";
import TaskCard from "./TaskCard";

const KanbanColumn = ({
  status,
  tasks,
  sprints,
  setSelectedTaskForAssignment,
  setShowTaskAssignmentModal,
  navigate,
  project,
  expandedStatus,
  toggleStatusExpand,
  totalPages,
  currentPage,
  handlePageChange,
}) => {
  return (
    <Droppable droppableId={status}>
      {(provided) => (
        <div
          ref={provided.innerRef}
          {...provided.droppableProps}
          className="bg-gray-900 rounded-lg p-4 min-h-[200px] border border-gray-700 transition-all duration-300"
        >
          {/* Header with Toggle Button */}
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-lg font-semibold text-white">{status}</h3>
            <button
              onClick={() => toggleStatusExpand(status)}
              className="text-sm text-gray-300 hover:text-white transition-colors"
            >
              {expandedStatus[status] ? "−" : "+"}
            </button>
          </div>

          {/* Tasks List (conditionally rendered) */}
          {expandedStatus[status] && (
            <>
              {tasks?.map((task, index) => (
                <Draggable key={task._id} draggableId={task._id} index={index}>
                  {(provided) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.draggableProps}
                      {...provided.dragHandleProps}
                    >
                      <TaskCard
                        task={task}
                        sprints={sprints}
                        setSelectedTaskForAssignment={setSelectedTaskForAssignment}
                        setShowTaskAssignmentModal={setShowTaskAssignmentModal}
                        navigate={navigate}
                        project={project}
                      />
                    </div>
                  )}
                </Draggable>
              ))}
              {provided.placeholder}
            </>
          )}

          {/* Empty State */}
          {expandedStatus[status] && tasks?.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              <div className="text-4xl mb-2">📭</div>
              <p className="text-sm">No tasks in {status}</p>
            </div>
          )}

          {/* Pagination Controls */}
          {expandedStatus[status] && totalPages[status] > 1 && (
            <div className="flex justify-center items-center gap-2 mt-4 pt-4 border-t border-gray-700">
              <button
                onClick={() => handlePageChange(status, currentPage[status] - 1)}
                disabled={currentPage[status] === 1}
                className="px-3 py-1 text-sm bg-gray-700 text-white rounded hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                ←
              </button>

              <div className="flex gap-1">
                {Array.from(
                  { length: Math.min(5, totalPages[status]) },
                  (_, i) => {
                    let pageNum;
                    if (totalPages[status] <= 5) {
                      pageNum = i + 1;
                    } else if (currentPage[status] <= 3) {
                      pageNum = i + 1;
                    } else if (
                      currentPage[status] >= totalPages[status] - 2
                    ) {
                      pageNum = totalPages[status] - 4 + i;
                    } else {
                      pageNum = currentPage[status] - 2 + i;
                    }

                    return (
                      <button
                        key={pageNum}
                        onClick={() => handlePageChange(status, pageNum)}
                        className={`px-3 py-1 text-sm rounded ${
                          currentPage[status] === pageNum
                            ? "bg-blue-600 text-white"
                            : "bg-gray-700 text-white hover:bg-gray-600"
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  }
                )}
              </div>

              <button
                onClick={() => handlePageChange(status, currentPage[status] + 1)}
                disabled={currentPage[status] === totalPages[status]}
                className="px-3 py-1 text-sm bg-gray-700 text-white rounded hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                →
              </button>
            </div>
          )}
        </div>
      )}
    </Droppable>
  );
};

export default KanbanColumn; 