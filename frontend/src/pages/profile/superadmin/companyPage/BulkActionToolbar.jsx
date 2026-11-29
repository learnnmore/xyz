import { HiOutlineCheck, HiOutlineBan, HiOutlineTrash } from 'react-icons/hi';

const BulkActionToolbar = ({ selectedCompanies, setSelectedCompanies, handleBulkAction }) => {
  if (selectedCompanies.length === 0) return null;
  
  return (
    <div className="bg-secondary bg-opacity-20 p-3 rounded-lg mb-4 flex flex-wrap gap-2 items-center justify-between border-l-4 border-secondary animate-fadeIn">
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium">{selectedCompanies.length} companies selected</span>
        <button 
          onClick={() => setSelectedCompanies([])}
          className="text-xs underline text-gray-400 hover:text-white"
        >
          Clear selection
        </button>
      </div>
      <div className="flex gap-2">
        <button 
          className="btn bg-green-600 hover:bg-green-700 text-white text-sm py-1 flex items-center gap-1"
          onClick={() => handleBulkAction('activate')}
        >
          <HiOutlineCheck size={16} /> Activate
        </button>
        <button 
          className="btn bg-orange-600 hover:bg-orange-700 text-white text-sm py-1 flex items-center gap-1"
          onClick={() => handleBulkAction('deactivate')}
        >
          <HiOutlineBan size={16} /> Deactivate
        </button>
        <button 
          className="btn bg-red-600 hover:bg-red-700 text-white text-sm py-1 flex items-center gap-1"
          onClick={() => handleBulkAction('delete')}
        >
          <HiOutlineTrash size={16} /> Delete
        </button>
      </div>
    </div>
  );
};

export default BulkActionToolbar;
