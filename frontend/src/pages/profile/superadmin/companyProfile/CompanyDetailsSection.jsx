
const CompanyDetailsSection = ({ title, children }) => {
  return (
    <div className="card mb-6">
      <h3 className="text-xl font-bold mb-4 pb-2 border-b border-gray-700">
        {title}
      </h3>
      {children}
    </div>
  );
};

export default CompanyDetailsSection;
