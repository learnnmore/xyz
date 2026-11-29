import SidebarLayoutAdmin from "../../../layout/SidebarLayoutAdmin";
import { useState, useEffect } from "react";
import CompanyFilters from "./CompanyFilters";
import BulkActionToolbar from "./BulkActionToolbar";
import CompanyCard from "./CompanyCard";
import Pagination from "./Pagination";
import AddCompanyModal from "./AddCompanyModal";
import {
  HiOutlineDownload,
  HiOutlinePlus,
  HiAdjustments,
} from "react-icons/hi";
import axiosInstance from "../../../../components/ui/reusable/axiosInstance";

const CompanyPage = () => {
  const [companies, setCompanies] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(4);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedCompanies, setSelectedCompanies] = useState([]);

  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");

  const [sortBy, setSortBy] = useState("name");
  const [sortOrder, setSortOrder] = useState("asc");

  const fetchCompanies = async () => {
    try {
      const { data } = await axiosInstance.get("/company/all-companies-stats", {
        params: {
          search: searchQuery,
          status: filterStatus,
          page: currentPage,
          limit: itemsPerPage,
          sortBy,
          sortOrder,
        },
      });
      setCompanies(data.data);
      setTotalPages(data.totalPages || 1);
    } catch (err) {
      console.error("Failed to fetch companies", err);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, [searchQuery, filterStatus, currentPage, itemsPerPage, sortBy, sortOrder]);

  const handleSelectCompany = (id) => {
    setSelectedCompanies((prev) =>
      prev.includes(id) ? prev.filter((cid) => cid !== id) : [...prev, id]
    );
  };

  const resetFilters = () => {
    setSearchQuery("");
    setFilterStatus("all");
    setSortBy("name");
    setSortOrder("asc");
    setCurrentPage(1);
  };

  const handleBulkAction = (action) => {
    switch (action) {
      case "activate":
        setCompanies((prev) =>
          prev.map((company) =>
            selectedCompanies.includes(company.id)
              ? { ...company, isActive: true }
              : company
          )
        );
        break;
      case "deactivate":
        setCompanies((prev) =>
          prev.map((company) =>
            selectedCompanies.includes(company.id)
              ? { ...company, isActive: false }
              : company
          )
        );
        break;
      case "delete":
        setCompanies((prev) =>
          prev.filter((company) => !selectedCompanies.includes(company.id))
        );
        break;
      default:
        break;
    }
    setSelectedCompanies([]);
    setShowBulkActions(false);
  };

  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleAddCompany = (newCompany) => {
    setCompanies((prev) => [newCompany, ...prev]);
  };

  const [showBulkActions, setShowBulkActions] = useState(false);

  useEffect(() => {
    setShowBulkActions(selectedCompanies.length > 0);
  }, [selectedCompanies]);
  return (
    <SidebarLayoutAdmin>
      <div>
        {" "}
        <div className="bg-page rounded-lg p-6 mb-6 text-white fluffy-border">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold">
                Company Management
              </h1>
              <p className="text-gray-400 mt-1">
                Manage all companies in your platform
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                className="btn btn-primary flex items-center gap-2"
                onClick={() => setIsModalOpen(true)}
              >
                <HiOutlinePlus size={20} /> Add Company
              </button>
              <button
                className="btn bg-primary-light hover:bg-secondary text-white flex items-center gap-2"
                onClick={() =>
                  window.alert("Export functionality would go here")
                }
              >
                <HiOutlineDownload size={20} /> Export
              </button>
              <button
                className="btn bg-primary-light hover:bg-primary text-gray-300 hover:text-white flex items-center gap-2"
                onClick={() =>
                  window.alert("View settings functionality would go here")
                }
              >
                <HiAdjustments size={20} /> Settings
              </button>
            </div>
          </div>
        </div>
        <CompanyFilters
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          filterStatus={filterStatus}
          setFilterStatus={setFilterStatus}
          sortBy={sortBy}
          setSortBy={setSortBy}
          sortOrder={sortOrder}
          setSortOrder={setSortOrder}
          resetFilters={resetFilters}
        />
        <BulkActionToolbar
          selectedCompanies={selectedCompanies}
          setSelectedCompanies={setSelectedCompanies}
          handleBulkAction={handleBulkAction}
        />
        {companies && (
          <div className="bg-page p-4 rounded-lg mb-4 text-white fluffy-border">
            <div className="flex flex-col sm:flex-row gap-4 justify-between items-center">
              {/* Company Count and Filters Description */}
              <div className="flex items-center gap-3 w-full sm:w-auto">
                <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center shrink-0">
                  <span className="font-bold text-white">
                    {companies.length}
                  </span>
                </div>
                <div>
                  <p className="text-lg font-medium">Companies Found</p>
                  <p className="text-xs text-gray-400 flex flex-wrap gap-1">
                    {filterStatus !== "all" && (
                      <span>
                        {filterStatus === "active" ? "Active" : "Inactive"} •
                      </span>
                    )}
                    {searchQuery && <span>Search: "{searchQuery}" •</span>}
                    {sortBy && sortOrder && (
                      <span>
                        Sorted by {sortBy === "createdDate" ? "date" : sortBy} (
                        {sortOrder === "asc" ? "ascending" : "descending"})
                      </span>
                    )}
                  </p>
                </div>
              </div>

              {/* Filters Right Side */}
              <div className="flex gap-3 items-center w-full sm:w-auto justify-between sm:justify-end">
                <button
                  className="text-xs text-gray-400 hover:text-white underline"
                  onClick={resetFilters}
                >
                  Clear all filters
                </button>
                <div className="hidden sm:flex text-sm text-gray-400 items-center gap-2">
                  <span>Show</span>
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
                  <span>per page</span>
                </div>
              </div>
            </div>
          </div>
        )}
        <div className="grid grid-cols-1 gap-6">
          {companies.length > 0 ? (
            companies.map((company) => (
              <div key={company._id} className="relative">
                <div className="absolute top-4 left-4">
                  <input
                    type="checkbox"
                    className="h-5 w-5 rounded border-gray-600 text-secondary focus:ring-secondary"
                    checked={selectedCompanies.includes(company._id)}
                    onChange={() => handleSelectCompany(company._id)}
                  />
                </div>
                <div className="pl-12">
                  <CompanyCard company={company} />
                </div>
              </div>
            ))
          ) : (
            <div className="bg-page rounded-lg p-12 text-center text-white fluffy-border">
              <div className="flex flex-col items-center">
                <div className="w-20 h-20 rounded-full bg-primary-light flex items-center justify-center mb-4">
                  <HiOutlinePlus size={40} className="text-gray-400" />
                </div>
                <h3 className="text-xl font-semibold mb-2">
                  No companies found
                </h3>
                <p className="text-gray-400 max-w-md mb-6">
                  No companies match your current search criteria. Try adjusting
                  your filters or create a new company.
                </p>
                <div className="flex gap-4">
                  <button
                    className="btn btn-primary flex items-center gap-2"
                    onClick={() => setIsModalOpen(true)}
                  >
                    <HiOutlinePlus size={20} /> Add Company
                  </button>
                  <button
                    className="btn bg-primary-light hover:bg-primary text-gray-300 hover:text-white"
                    onClick={resetFilters}
                  >
                    Reset Filters
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
        {/* Pagination */}
        {companies.length > 0 && (
          <Pagination
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
            totalPages={totalPages}
            itemsPerPage={itemsPerPage}
            setItemsPerPage={setItemsPerPage}
            totalItems={companies.length}
            currentItems={companies.length}
          />
        )}
        <AddCompanyModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSubmit={handleAddCompany}
        />
      </div>
    </SidebarLayoutAdmin>
  );
};

export default CompanyPage;
