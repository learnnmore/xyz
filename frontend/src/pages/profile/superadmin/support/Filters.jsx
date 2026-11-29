import { useState } from "react";

export default function Filters({ onFilterChange, companies }) {
  const [status, setStatus] = useState("");
  const [company, setCompany] = useState("");

  const handleChange = (key, value) => {
    const updatedFilters = { status, company, [key]: value };
    if (key === "status") setStatus(value);
    else setCompany(value);
    onFilterChange(updatedFilters);
  };

  return (
    <div className="flex flex-wrap gap-4 mb-6">
      <div>
        <label className="block text-sm text-gray-200 mb-1">Status</label>
        <select
          className="border border-gray-300 px-3 py-2 rounded-md bg-[#2a2a2a] text-white"
          value={status}
          onChange={(e) => handleChange("status", e.target.value)}
        >
          <option value="">All</option>
          <option value="open">🟥 Open</option>
          <option value="close">🟩 Close</option>
        </select>
      </div>
      <div>
        <label className="block text-sm text-gray-200 mb-1">Company</label>
        <select
          className="border border-gray-300 px-3 py-2 rounded-md bg-[#2a2a2a] text-white"
          value={company}
          onChange={(e) => handleChange("company", e.target.value)}
        >
          <option value="">All Companies</option>
          {companies.map((comp) => (
            <option key={comp} value={comp}>
              {comp}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
