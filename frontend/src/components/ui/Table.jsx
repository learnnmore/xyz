import React from 'react';

export const Table = ({ children, className = '' }) => {
  return (
    <div className="overflow-x-auto">
      <table className={`min-w-full bg-[#111827] text-left border border-gray-700 rounded-lg ${className}`}>
        {children}
      </table>
    </div>
  );
};

export const TableHeader = ({ children }) => (
  <thead className="text-sm text-gray-300 border-b border-gray-700">
    {children}
  </thead>
);

export const TableBody = ({ children }) => (
  <tbody>{children}</tbody>
);

export const TableRow = ({ children, className = '' }) => (
  <tr className={`border-b border-gray-800 hover:bg-[#2c2c2c] transition ${className}`}>
    {children}
  </tr>
);

export const TableHead = ({ children }) => (
  <th className="py-3 px-4">{children}</th>
);

export const TableCell = ({ children, colSpan }) => (
  <td colSpan={colSpan} className="py-3 px-4">{children}</td>
);
