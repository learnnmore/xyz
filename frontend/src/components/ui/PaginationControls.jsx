import React from "react";
import { FaArrowLeft, FaArrowRight } from "react-icons/fa";

const PaginationControls = ({
  currentPage,
  totalPages,
  nextPage,
  prevPage,
  goToPage,
}) => {
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <div className="mt-6 flex flex-col gap-4">
      <div className="flex justify-between items-center">
        <button
          onClick={prevPage}
          disabled={currentPage === 1}
          className="flex cursor-pointer items-center gap-1 px-3 py-1 text-sm border border-gray-600 rounded hover:bg-gray-700 disabled:opacity-50"
        >
          <FaArrowLeft /> Prev
        </button>

        <span className="text-gray-400 text-sm">
          Page {currentPage} of {totalPages}
        </span>

        <button
          onClick={nextPage}
          disabled={currentPage === totalPages}
          className="flex items-center cursor-pointer gap-1 px-3 py-1 text-sm border border-gray-600 rounded hover:bg-gray-700 disabled:opacity-50"
        >
          Next <FaArrowRight />
        </button>
      </div>

      <div className="overflow-x-auto scrollbar-thin">
        <div className="flex gap-2 py-1 min-w-max">
          {pages.map((pageNum) => (
            <button
              key={pageNum}
              onClick={() => goToPage && goToPage(pageNum)}
              className={`px-3 py-1 text-sm cursor-pointer rounded border ${
                currentPage === pageNum
                  ? "bg-blue-600 text-white border-blue-600"
                  : "border-gray-600 text-gray-300 hover:bg-gray-700"
              }`}
            >
              {pageNum}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PaginationControls;
