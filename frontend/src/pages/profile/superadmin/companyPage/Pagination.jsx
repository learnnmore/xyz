import { HiChevronLeft, HiChevronRight } from 'react-icons/hi';

const Pagination = ({ 
  currentPage,
  setCurrentPage,
  totalPages,
  itemsPerPage,
  setItemsPerPage,
  totalItems,
  currentItems
}) => {
  return (
    <div className="mt-6 flex flex-col sm:flex-row justify-between items-center gap-4">
      <div className="text-sm text-gray-400">
        Showing {currentItems > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0} to {Math.min(currentPage * itemsPerPage, totalItems)} of {totalItems} items
      </div>
      
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 text-sm">
          <span className="text-gray-400">Show</span>
          <select 
            className="bg-page text-white rounded py-1 px-2 border border-gray-700"
            value={itemsPerPage}
            onChange={(e) => {
              setItemsPerPage(Number(e.target.value));
              setCurrentPage(1);
            }}
          >
            <option value={4}>4</option>
            <option value={8}>8</option>
            <option value={12}>12</option>
            <option value={24}>24</option>
          </select>
          <span className="text-gray-400">per page</span>
        </div>
        
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
            className={`p-2 rounded-lg ${currentPage === 1 ? 'text-gray-600 cursor-not-allowed' : 'text-white hover:opacity-90'}`}
          >
            <HiChevronLeft size={18} />
          </button>
          
          <div className="flex items-center gap-1">
            {[...Array(Math.min(5, totalPages))].map((_, index) => {
              let pageNumber;
              
              if (totalPages <= 5) {
                pageNumber = index + 1;
              } else if (currentPage <= 3) {
                pageNumber = index + 1;
              } else if (currentPage >= totalPages - 2) {
                pageNumber = totalPages - 4 + index;
              } else {
                pageNumber = currentPage - 2 + index;
              }
              
              return (
                <button 
                  key={index} 
                  onClick={() => setCurrentPage(pageNumber)}
                  className={`px-3 py-1 rounded-lg ${currentPage === pageNumber 
                    ? 'bg-secondary text-white' 
                    : 'text-white hover:opacity-90'}`}
                >
                  {pageNumber}
                </button>
              );
            })}
            
            {totalPages > 5 && currentPage < totalPages - 2 && (
              <>
                <span className="text-gray-400">...</span>
                <button 
                  onClick={() => setCurrentPage(totalPages)}
                  className="px-3 py-1 rounded-lg text-white hover:opacity-90"
                >
                  {totalPages}
                </button>
              </>
            )}
          </div>
          
          <button 
            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
            disabled={currentPage === totalPages || totalPages === 0}
            className={`p-2 rounded-lg ${currentPage === totalPages || totalPages === 0 ? 'text-gray-600 cursor-not-allowed' : 'text-white hover:opacity-90'}`}
          >
            <HiChevronRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Pagination;
