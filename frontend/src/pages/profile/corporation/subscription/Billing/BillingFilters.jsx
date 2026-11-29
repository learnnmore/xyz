const BillingFilters = ({ onFilter }) => {
  const years = ["2025", "2024", "2023"];

  return (
    <div className="mb-4">
      <label className="mr-2 font-medium">Filter by year:</label>
      <select
        onChange={(e) => onFilter(e.target.value)}
        className="border px-2 py-1 rounded"
      >
        <option value="">All</option>
        {years.map((year) => (
          <option key={year} value={year}>
            {year}
          </option>
        ))}
      </select>
    </div>
  );
};

export default BillingFilters;
