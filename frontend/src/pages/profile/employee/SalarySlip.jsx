import React, { forwardRef, useEffect } from "react";

const SalarySlip = forwardRef(
  (
    {
      companyLogo = "https://codexuslabs.com/img/logonew.png",
      companyName = "CodexusLabs",
      payMonth = "March 2025",
      employeeDetails = {},
      earnings = [],
      deductions = [],
      netSalary = 0,
      onReadyToPrint,
    },
    ref
  ) => {
    const totalEarnings = earnings.reduce((acc, curr) => acc + curr.amount, 0);
    const totalDeductions = deductions.reduce(
      (acc, curr) => acc + curr.amount,
      0
    );

    const empDetailsArray = Object.entries(employeeDetails);

    const chunkedEmpDetails = [];
    for (let i = 0; i < empDetailsArray.length; i += 2) {
      chunkedEmpDetails.push(empDetailsArray.slice(i, i + 2));
    }

    useEffect(() => {
      if (onReadyToPrint) {
        onReadyToPrint();
      }
    }, [
      onReadyToPrint,
      companyLogo,
      companyName,
      payMonth,
      employeeDetails,
      earnings,
      deductions,
      netSalary,
    ]);

    return (
      <div
        ref={ref}
        className="max-w-3xl mx-auto border border-gray-300 p-8 text-black font-sans print:m-0 print:max-w-full print:border-0 print:shadow-none"
      >
        {/* ... rest of your component JSX ... */}
        <div className="text-center border-b-2 border-gray-800 pb-5 mb-8">
          <img
            src={companyLogo}
            alt={`${companyName} Logo`}
            className="mx-auto w-24 mb-2"
          />
          <h2 className="text-2xl font-semibold text-[#2b2d42]">
            {companyName}
          </h2>
          <p className="text-base">{`Salary Slip - ${payMonth}`}</p>
        </div>

        {/* Employee Details Table */}
        <div className="font-bold text-lg mb-3 border-b border-gray-300 pb-1">
          Employee Details
        </div>
        <table className="w-full border-collapse mb-8 text-sm">
          <tbody>
            {chunkedEmpDetails.map((pair, idx) => (
              <tr key={idx}>
                {pair.map(([key, value]) => (
                  <React.Fragment key={key}>
                    <td className="border border-gray-300 p-2 font-semibold capitalize">
                      {key
                        .replace(/([A-Z])/g, " $1")
                        .replace(/^./, (str) => str.toUpperCase())}
                      :
                    </td>
                    <td className="border border-gray-300 p-2">{value}</td>
                  </React.Fragment>
                ))}
                {pair.length === 1 && (
                  <>
                    <td className="border border-gray-300 p-2"></td>
                    <td className="border border-gray-300 p-2"></td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>

        {/* Earnings & Deductions Table */}
        <div className="font-bold text-lg mb-3 border-b border-gray-300 pb-1">
          Earnings & Deductions
        </div>
        <table className="w-full border-collapse mb-4 text-sm">
          <thead>
            <tr>
              <th className="border border-gray-300 p-2 text-left">Earnings</th>
              <th className="border border-gray-300 p-2 text-right">
                Amount (₹)
              </th>
              <th className="border border-gray-300 p-2 text-left">
                Deductions
              </th>
              <th className="border border-gray-300 p-2 text-right">
                Amount (₹)
              </th>
            </tr>
          </thead>
          <tbody>
            {[...Array(Math.max(earnings.length, deductions.length))].map(
              (_, idx) => (
                <tr
                  key={idx}
                  className={
                    idx === Math.max(earnings.length, deductions.length) - 1
                      ? "font-bold"
                      : ""
                  }
                >
                  <td className="border border-gray-300 p-2">
                    {earnings[idx]?.name || ""}
                  </td>
                  <td className="border border-gray-300 p-2 text-right">
                    {earnings[idx]?.amount?.toLocaleString() || ""}
                  </td>
                  <td className="border border-gray-300 p-2">
                    {deductions[idx]?.name || ""}
                  </td>
                  <td className="border border-gray-300 p-2 text-right">
                    {deductions[idx]?.amount?.toLocaleString() || ""}
                  </td>
                </tr>
              )
            )}
            {/* Totals row */}
            <tr className="font-bold">
              <td className="border border-gray-300 p-2">Total Earnings</td>
              <td className="border border-gray-300 p-2 text-right">
                {totalEarnings.toLocaleString()}
              </td>
              <td className="border border-gray-300 p-2">Total Deductions</td>
              <td className="border border-gray-300 p-2 text-right">
                {totalDeductions.toLocaleString()}
              </td>
            </tr>
          </tbody>
        </table>

        <p className="text-right text-lg font-bold mb-6">{`Net Salary: ₹${netSalary.toLocaleString()}`}</p>

        <div className="text-center text-xs text-gray-600 mt-6">
          This is a system-generated document and does not require a signature.
          <br />© 2025 {companyName} – www.codexuslabs.com
        </div>
      </div>
    );
  }
);

export default SalarySlip;
